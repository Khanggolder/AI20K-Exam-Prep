const providerNames = ['mock', 'gemini', 'openai', 'ollama'];
export { providerNames };

class ProviderError extends Error {
  constructor(message, retryable = false) {
    super(message);
    this.retryable = retryable;
  }
}

async function post(url, payload, headers = {}, request = fetch) {
  let response;
  try {
    response = await request(url, {
      method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(payload),
      signal: AbortSignal.timeout(90_000), redirect: 'error'
    });
  } catch {
    throw new ProviderError('Không kết nối được provider hoặc yêu cầu đã hết hạn.', true);
  }
  if (!response.ok) throw new ProviderError('Provider trả HTTP ' + response.status, response.status === 429 || response.status >= 500);
  try { return await response.json(); }
  catch { throw new ProviderError('Provider trả dữ liệu JSON không hợp lệ.', true); }
}

const chatResult = (text, input, output) => {
  if (!text?.trim()) throw new ProviderError('Provider không trả văn bản.', true);
  return { text, input, output };
};

export function provider(config, env = process.env, request = fetch) {
  const model = config.model;
  if (config.provider === 'mock') return {
    async complete({ mode, count }) {
      if (mode === 'verify') return chatResult('{"results":[{"i":0,"verdict":"pass","reason":"Fixture only"}]}', 140, 25);
      const item = {
        subtopic: 'Fixture · Round-robin', question: 'Hai worker độc lập xử lý cùng một queue round-robin. Sau khi cả hai nhận một job, cơ chế nào xác định thứ tự hoàn thành?',
        codeSnippet: '', options: [{ key: 'A', text: 'Thời gian xử lý và lịch thực thi' }, { key: 'B', text: 'Chỉ thứ tự nhận job' }],
        correctAnswers: ['A'], explanation: 'Round-robin chi phối phân phối công việc, worker có thể hoàn tất khác thứ tự nhận.',
        optionExplanations: { A: 'Tốc độ thực thi từng job quyết định thời điểm hoàn thành.', B: 'Phân phối công việc không đồng nghĩa với tuần tự hóa kết quả.' },
        takeaways: 'Tách thứ tự nhận khỏi thứ tự hoàn thành.', hints: [], tags: ['queue'], estimatedTime: 60, score: 1
      };
      return chatResult(JSON.stringify({ questions: Array.from({ length: count }, () => item) }), 140, 210 * count);
    }
  };

  const messages = prompt => [{ role: 'user', content: prompt }];
  if (config.provider === 'openai') {
    const token = env.OPENAI_API_KEY;
    if (!token) throw new Error('Cần OPENAI_API_KEY trong môi trường CLI.');
    const headers = { authorization: 'Bearer ' + token };
    return {
      async complete({ prompt, limit }) {
        const data = await post('https://api.openai.com/v1/chat/completions', {
          model, messages: messages(prompt), response_format: { type: 'json_object' }, max_completion_tokens: limit
        }, headers, request);
        return chatResult(data.choices?.[0]?.message?.content, data.usage?.prompt_tokens, data.usage?.completion_tokens);
      },
      async embed(texts, embeddingModel) {
        const data = await post('https://api.openai.com/v1/embeddings', { model: embeddingModel, input: texts }, headers, request);
        return { vectors: [...data.data].sort((a, b) => a.index - b.index).map(row => row.embedding), input: data.usage?.prompt_tokens, output: 0 };
      }
    };
  }
  if (config.provider === 'gemini') {
    const token = env.GEMINI_API_KEY;
    if (!token) throw new Error('Cần GEMINI_API_KEY trong môi trường CLI.');
    const headers = { 'x-goog-api-key': token };
    const endpoint = (name, method) => 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(name) + ':' + method;
    return {
      async complete({ prompt, limit }) {
        const data = await post(endpoint(model, 'generateContent'), {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', maxOutputTokens: limit }
        }, headers, request);
        const output = data.usageMetadata?.totalTokenCount !== undefined && data.usageMetadata?.promptTokenCount !== undefined
          ? Math.max(0, data.usageMetadata.totalTokenCount - data.usageMetadata.promptTokenCount) : undefined;
        return chatResult(data.candidates?.[0]?.content?.parts?.filter(part => !part.thought).map(part => part.text ?? '').join(''), data.usageMetadata?.promptTokenCount, output);
      },
      async embed(texts, embeddingModel) {
        const data = await post(endpoint(embeddingModel, 'batchEmbedContents'), {
          requests: texts.map(text => ({ model: 'models/' + embeddingModel, content: { parts: [{ text }] }, taskType: 'SEMANTIC_SIMILARITY' }))
        }, headers, request);
        return { vectors: data.embeddings?.map(item => item.values), output: 0 };
      }
    };
  }
  if (config.provider !== 'ollama') throw new Error('Provider chưa hỗ trợ.');
  const base = new URL(env.OLLAMA_HOST || 'http://127.0.0.1:11434');
  if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) || base.protocol !== 'http:' || base.username || base.password) {
    throw new Error('OLLAMA_HOST cần là URL HTTP loopback.');
  }
  return {
    async complete({ prompt, limit }) {
      const data = await post(new URL('/api/chat', base), {
        model, messages: messages(prompt), format: 'json', stream: false, options: { num_predict: limit }
      }, {}, request);
      return chatResult(data.message?.content, data.prompt_eval_count, data.eval_count);
    },
    async embed(texts, embeddingModel) {
      const data = await post(new URL('/api/embed', base), { model: embeddingModel, input: texts, truncate: false }, {}, request);
      return { vectors: data.embeddings, input: data.prompt_eval_count, output: 0 };
    }
  };
}
