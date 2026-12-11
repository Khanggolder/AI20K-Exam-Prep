import { Fragment } from 'react';
import katex from 'katex';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import javascript from 'highlight.js/lib/languages/javascript';
import 'katex/dist/katex.min.css';

hljs.registerLanguage('python', python);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('javascript', javascript);

export function Code({ text, language = 'python' }: { text: string; language?: string }) {
  const markup = hljs.getLanguage(language) ? hljs.highlight(text, { language, ignoreIllegals: true }).value : null;
  return <pre className="prep-code">{markup === null ? <code>{text}</code> : <code dangerouslySetInnerHTML={{ __html: markup }} />}</pre>;
}

function Formula({ value, display }: { value: string; display: boolean }) {
  try {
    const markup = katex.renderToString(value, { displayMode: display, trust: false, throwOnError: true, maxSize: 20, maxExpand: 100 });
    return <span className={display ? 'prep-math-display' : undefined} dangerouslySetInnerHTML={{ __html: markup }} />;
  } catch {
    return <code>{value}</code>;
  }
}

const fence = String.fromCharCode(96).repeat(3);
export function RichContent({ text }: { text: string }) {
  return <div className="prep-rich">{text.split(fence).map((part, index) => {
    if (index % 2 === 1) {
      const match = part.match(/^([\w+-]*)[ \t]*\r?\n/u);
      return <Code key={index} language={match?.[1] || 'python'} text={part.slice(match?.[0].length ?? 0).trimEnd()} />;
    }
    return <Fragment key={index}>{part.split(/(\$\$[\s\S]+?\$\$|(?<!\\)\$[^$\n]+?(?<!\\)\$)/gu).map((chunk, position) => {
      if (position % 2 === 0) return chunk;
      const display = chunk.startsWith('$$');
      const width = display ? 2 : 1;
      return <Formula key={position} value={chunk.slice(width, -width)} display={display} />;
    })}</Fragment>;
  })}</div>;
}
