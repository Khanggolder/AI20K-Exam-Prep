import { useId } from 'react';
import { correct, isAnswered } from './engine';
import { questionTypeLabels } from './model';
import type { Response } from './model';
import { usesRubric } from './schema';
import type { Question } from './schema';
import { Code, RichContent } from './RichContent';

interface Props {
  question: Question;
  answer?: Response;
  onAnswer?: (answer: Response) => void;
  reveal?: boolean;
  onGrade?: (grade: boolean) => void;
}

export function QuestionView({ question: q, answer, onAnswer, reveal = false, onGrade }: Props) {
  const id = useId();
  const rubric = usesRubric(q);
  const result = reveal && isAnswered(q, answer) ? correct(q, answer) : null;
  const multiple = q.questionType === 'multiple-choice';

  return <article className="prep-panel prep-question">
    <div className="prep-meta"><span>Module {q.module}</span><span>{q.topic}</span><span>{q.difficulty}</span><span>{q.targetTrack}</span></div>
    <div className="prep-question-title" id={id}><RichContent text={q.question} /></div>
    {q.codeSnippet && <Code text={q.codeSnippet} language={q.topic === 'SQL' ? 'sql' : 'python'} />}
    {q.coding && <dl className="prep-limits">
      <dt>Input</dt><dd>{q.coding.inputSpec}</dd><dt>Output</dt><dd>{q.coding.outputSpec}</dd><dt>Ràng buộc</dt><dd>{q.coding.constraints}</dd>
      <dt>Ví dụ</dt><dd>{q.coding.samples.map((row, index) => <div key={index}><code>{row.input}</code> → <code>{row.output}</code></div>)}</dd>
    </dl>}
    <p className="prep-muted prep-small">{questionTypeLabels[q.questionType]}{multiple && ' · Chọn tất cả lựa chọn đúng'}</p>
    {q.options.length ? <div className="prep-options" role="group" aria-labelledby={id}>
      {q.options.map((option, index) => {
        const checked = answer?.selected?.includes(option.key) ?? false;
        const isCorrect = q.correctAnswers.includes(option.key);
        return <label key={option.key} className={['prep-option', checked && 'is-selected', reveal && isCorrect && 'is-correct', reveal && checked && !isCorrect && 'is-wrong'].filter(Boolean).join(' ')}>
          <input type={multiple ? 'checkbox' : 'radio'} name={id} checked={checked} disabled={!onAnswer || reveal} onChange={() => {
            const selected = multiple ? checked ? (answer?.selected ?? []).filter(key => key !== option.key) : [...(answer?.selected ?? []), option.key] : [option.key];
            onAnswer?.({ selected });
          }} />
          <span className="prep-option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
          <span><RichContent text={option.text} />{reveal && <small>{isCorrect ? 'Đáp án đúng. ' : 'Phương án sai. '}{q.optionExplanations[option.key]}</small>}</span>
        </label>;
      })}
    </div> : q.questionType === 'numerical' ?
      <label className="prep-text-answer">Đáp án của bạn<input inputMode="decimal" value={answer?.text ?? ''} disabled={reveal || !onAnswer} onChange={event => onAnswer?.({ text: event.target.value })} /></label> :
      <label className="prep-text-answer">Đáp án của bạn<textarea rows={rubric ? 7 : 2} spellCheck={!q.codeSnippet && !q.coding} value={answer?.text ?? ''} disabled={reveal || !onAnswer} onChange={event => onAnswer?.({ text: event.target.value })} /></label>}
    {reveal && <section className="prep-explanation" aria-label="Giải thích đáp án">
      <strong>{result === true ? 'Chính xác' : result === false ? 'Chưa chính xác' : rubric ? 'Đối chiếu rubric' : 'Đáp án và giải thích'}</strong>
      {!q.options.length && q.correctAnswers.length > 0 && <p>Đáp án {q.correctAnswers.join(' · ')}</p>}
      <RichContent text={q.explanation} />
      <p><b>Ghi nhớ</b> {q.takeaways}</p>
      {q.quickMethod && <p><b>Cách giải nhanh</b> {q.quickMethod}</p>}
      {q.example && <p><b>Ví dụ</b> {q.example}</p>}
      {q.rubric && <ul>{q.rubric.map(item => <li key={item}>{item}</li>)}</ul>}
      {q.coding && <><Code text={q.coding.referenceSolution} /><p>{q.coding.complexity}</p></>}
      {onGrade && rubric && answer?.text?.trim() && answer.selfGrade === undefined && <div className="prep-actions">
        <button type="button" onClick={() => onGrade(true)}>Đạt rubric</button><button type="button" onClick={() => onGrade(false)}>Chưa đạt</button>
      </div>}
    </section>}
  </article>;
}
