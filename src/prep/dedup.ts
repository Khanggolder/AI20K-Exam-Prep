import { canShuffle, fold, normalize, optionText, schemaErrors } from './schema.ts';
import type { Draft, Question } from './schema.ts';

export type DuplicateKind = 'id' | 'exact' | 'template' | 'near' | 'semantic' | 'intent' | 'conflict';
export type Match = { id: string; withId: string; kind: DuplicateKind; similarity: number; disposition: 'duplicate' | 'review' };
export interface DedupConfig {
  jaccard: number;
  fuzzy: number;
  cosine: number;
  embeddings?: ReadonlyMap<string, number[]>;
  distinct?: ReadonlySet<string>;
}
export const thresholds = { jaccard: 0.76, fuzzy: 0.88, cosine: 0.9 };
export const pairKey = (a: string, b: string) => [a, b].sort().join('\u0000');

// Stable 64-bit FNV-1a fingerprints. Exact matches also compare canonical text.
export function fingerprint(value: string) {
  let hash = 0xcbf29ce484222325n;
  for (const byte of new TextEncoder().encode(value)) {
    hash ^= BigInt(byte);
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, '0');
}

const ticks = String.fromCharCode(96).repeat(3);
const fenced = new RegExp(ticks + '[\\w+-]*[ \\t]*\\r?\\n([\\s\\S]*?)' + ticks, 'gu');
const stemText = (q: Draft) => normalize(q.question.replace(fenced, ' CODEBLOCK ')).replace(/[?:.]+$/u, '').trim();
const sourceCode = (q: Draft) => [q.codeSnippet, ...Array.from(q.question.matchAll(fenced), match => match[1])].filter(Boolean).join('\n');
const cleanCode = (code: string) => code.replace(/\r\n/g, '\n').trimEnd().split('\n').map(line => line.trimEnd()).join('\n');
const optionsKey = (q: Draft) => {
  const options = q.options.map(o => optionText(o.text, q));
  return JSON.stringify(canShuffle(q) ? options.sort() : options);
};
const canonical = (q: Draft) => JSON.stringify([stemText(q), cleanCode(sourceCode(q)), optionsKey(q)]);
const correctKey = (q: Draft) => JSON.stringify(q.correctAnswers.map(key => optionText(q.options.find(o => o.key === key)?.text ?? key, q)).sort());

const literals = /(?<![\p{L}\p{N}_])(?:\d+(?:[.,]\d+)?)(?![\p{L}\p{N}_])/gu;
const knownCode = new Set('and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return True try while with yield print len sum range str int float list tuple set dict enumerate sorted zip map filter min max abs round isinstance append extend get items keys values shape reshape mean axis loc iloc np pd array arange zeros ones groupby merge SELECT FROM WHERE GROUP BY JOIN AS ON ORDER WITH HAVING DESC ASC NULL'.split(' '));
function codeTemplate(code: string) {
  const identifiers = new Map<string, string>();
  return cleanCode(code).split('\n').filter(line => line.trim()).map(line => {
    const indent = line.match(/^\s*/u)?.[0].replace(/\t/g, '    ').length ?? 0;
    const tokens = line.trim().match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\d+(?:\.\d+)?|[^\s]/g) ?? [];
    return indent + ':' + tokens.map((token, index) => {
      if (/^\d/u.test(token)) return '#';
      if (!/^[A-Za-z_]/u.test(token) || knownCode.has(token) || tokens[index - 1] === '.') return token;
      if (!identifiers.has(token)) identifiers.set(token, '$' + identifiers.size);
      return identifiers.get(token);
    }).join(' ');
  }).join('\n');
}

function templateKey(q: Draft) {
  const stem = stemText(q);
  const code = sourceCode(q);
  if (!code && !/\d/u.test(stem)) return '';
  // Keep operators and literal strings. Stem wording still matters when code is alike.
  return JSON.stringify([q.module, q.questionType, stem.replace(literals, '#'), codeTemplate(code)]);
}

const words = (s: string) => fold(s).match(/[\p{L}\p{N}_]+|[+*/=<>!-]/gu) ?? [];
const grams = (tokens: string[], n: number) => new Set(tokens.slice(0, Math.max(0, tokens.length - n + 1)).map((_, i) => tokens.slice(i, i + n).join('\u0001')));
const intersection = (a: Set<string>, b: Set<string>) => {
  let count = 0;
  for (const item of a) if (b.has(item)) count++;
  return count;
};
export function jaccard(a: Set<string>, b: Set<string>) {
  const shared = intersection(a, b);
  return shared / (a.size + b.size - shared || 1);
}
function dice(a: Set<string>, b: Set<string>) {
  return 2 * intersection(a, b) / (a.size + b.size || 1);
}
export function cosine(a: number[], b: number[]) {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0, squareA = 0, squareB = 0;
  a.forEach((value, i) => { dot += value * b[i]; squareA += value ** 2; squareB += b[i] ** 2; });
  return squareA && squareB ? dot / Math.sqrt(squareA * squareB) : 0;
}
export function stamp(q: Draft): Question {
  return { ...q, contentHash: fingerprint(canonical(q)), semanticFingerprint: fingerprint(templateKey(q) || stemText(q)) };
}

export function deduplicate(input: Draft[], overrides: Partial<DedupConfig> = {}) {
  const config = { ...thresholds, ...overrides };
  const ids = new Set<string>();
  const exact = new Map<string, Question>();
  const stems = new Map<string, Question>();
  const templates = new Map<string, Question>();
  const accepted: Question[] = [];
  const invalid: { id: string; issues: string[] }[] = [];
  const matches: Match[] = [];
  const indexed = new Map<string, Set<Question>>();
  const byIntent = new Map<string, Question>();
  const features = new Map<Question, { bigrams: Set<string>; chars: Set<string> }>();

  for (const [index, draft] of input.entries()) {
    const issues = schemaErrors(draft);
    if (issues.length) { invalid.push({ id: draft?.id ?? String(index), issues }); continue; }
    const q = stamp(draft);
    const canonicalText = canonical(q);
    const stem = stemText(q);
    const code = cleanCode(sourceCode(q));
    const stemCode = JSON.stringify([stem, code]);
    const template = templateKey(q);
    const intent = q.tags.find(tag => tag.startsWith('intent:'));
    const comparisonText = [stem, code].filter(Boolean).join('\n');
    const tokens = words(comparisonText);
    const bigrams = grams(tokens, 2);
    const chars = grams(Array.from(fold(comparisonText)), 3);
    const embedding = config.embeddings?.get(q.id);
    let match: Match | undefined;
    const detect = (other: Question | undefined, kind: DuplicateKind, similarity: number, disposition: Match['disposition']) => {
      if (!other || (disposition === 'review' && config.distinct?.has(pairKey(q.id, other.id)))) return;
      if (!match || (match.disposition === disposition && match.similarity < similarity)) match = { id: q.id, withId: other.id, kind, similarity, disposition };
    };

    if (ids.has(q.id)) {
      matches.push({ id: q.id, withId: q.id, kind: 'id', similarity: 1, disposition: 'duplicate' });
      continue;
    }
    ids.add(q.id);
    const identical = exact.get(canonicalText);
    if (identical) {
      const sameAnswer = correctKey(identical) === correctKey(q);
      detect(identical, sameAnswer ? 'exact' : 'conflict', 1, sameAnswer ? 'duplicate' : 'review');
    } else if (template && templates.has(template)) {
      detect(templates.get(template), 'template', 1, 'duplicate');
    } else {
      const sameStem = stems.get(stemCode);
      detect(sameStem, 'near', 1, 'review');
      const candidates = new Set<Question>();
      for (const gram of bigrams) for (const item of indexed.get(gram) ?? []) candidates.add(item);
      for (const other of candidates) {
        if (q.module !== other.module) continue;
        const previous = features.get(other)!;
        const overlap = jaccard(bigrams, previous.bigrams);
        const fuzzy = dice(chars, previous.chars);
        if (overlap >= config.jaccard || fuzzy >= config.fuzzy) detect(other, 'near', Math.max(overlap, fuzzy), 'review');
      }
      if (embedding) for (const other of accepted) {
        const previous = config.embeddings?.get(other.id);
        if (!previous) continue;
        const similarity = cosine(embedding, previous);
        if (similarity >= config.cosine) detect(other, 'semantic', similarity, 'review');
      }
      if (!match && intent) detect(byIntent.get(intent), 'intent', 0.8, 'review');
    }
    if (match) {
      matches.push(match);
      // Keep review candidates searchable by canonical ID/text so repeated variants are counted once.
      if (match.disposition === 'review') exact.set(canonicalText, q);
      continue;
    }
    exact.set(canonicalText, q);
    stems.set(stemCode, q);
    if (template) templates.set(template, q);
    if (intent) byIntent.set(intent, q);
    features.set(q, { bigrams, chars });
    for (const gram of bigrams) {
      const bucket = indexed.get(gram) ?? new Set<Question>();
      bucket.add(q);
      indexed.set(gram, bucket);
    }
    accepted.push(q);
  }
  const conflicts = new Set(matches.filter(m => m.kind === 'conflict').map(m => m.withId));
  const independent = accepted.filter(q => !conflicts.has(q.id));
  return {
    total: input.length,
    independent,
    matches,
    invalid,
    removed: matches.filter(m => m.disposition === 'duplicate').length,
    reviewCount: matches.filter(m => m.disposition === 'review').length + conflicts.size,
    counts: Object.fromEntries((['id', 'exact', 'template', 'near', 'semantic', 'intent', 'conflict'] as const).map(kind => [kind, matches.filter(m => m.kind === kind).length]))
  };
}
