import { useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import type { CommandLesson } from './types';

const penguin = [
  '.....####.....',
  '....######....',
  '...##W##W##...',
  '...###YY###...',
  '...##WWWW##...',
  '..##WWWWWW##..',
  '.###WWWWWW###.',
  '.###WWWWWW###.',
  '..##WWWWWW##..',
  '...##WWWW##...',
  '..YYYY..YYYY..',
];

export function Penguin() {
  return <div className="penguin" aria-hidden="true">
    {penguin.join('').split('').map((pixel, index) => <span key={index} data-pixel={pixel} />)}
  </div>;
}

export function Practice({ lesson, practiced, onClear }: {
  lesson: CommandLesson;
  practiced: boolean;
  onClear: () => void;
}) {
  const [step, setStep] = useState(0);
  const [input, setInput] = useState('');
  const [hint, setHint] = useState(false);
  const [history, setHistory] = useState<{ command: string; reply: string }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [draft, setDraft] = useState('');
  const target = lesson.animationScript[step];

  function run(event: FormEvent) {
    event.preventDefault();
    const command = input.trim();
    if (!command || finished) return;

    let reply = 'This simulator recognizes the commands shown in this lesson. Check the spelling or open the hint.';
    if (command === target.command.trim()) {
      reply = target.output || 'Command completed without output.';
      setHint(false);
      if (step + 1 === lesson.animationScript.length) {
        setFinished(true);
        onClear();
      } else {
        setStep(step + 1);
      }
    } else {
      const example = [...lesson.animationScript, ...lesson.examples].find(item => item.command.trim() === command);
      if (example) reply = `${example.output || 'Command completed without output.'}\nThat command ran. Try the current step to advance.`;
    }
    setHistory([...history, { command, reply }]);
    setHistoryIndex(history.length + 1);
    setInput('');
    setDraft('');
  }

  function recall(event: KeyboardEvent<HTMLInputElement>) {
    if (!history.length || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    if (historyIndex === history.length && event.key === 'ArrowDown') return;
    event.preventDefault();
    if (historyIndex === history.length) setDraft(input);
    const index = Math.max(0, Math.min(history.length, historyIndex + (event.key === 'ArrowUp' ? -1 : 1)));
    setHistoryIndex(index);
    setInput(index === history.length ? draft : history[index].command);
  }

  return <section className="panel practice" id="practice">
    <div className="section-heading">
      <h2>Try it in the terminal</h2>
      {practiced && <span className="tag">✓ Practice complete</span>}
    </div>
    <p className="practice-intro">Replay the demo by typing its commands. The terminal simulates the lesson on sample data.</p>
    <div className="practice-terminal terminal">
      <div className="terminal-title"><span aria-hidden="true">● ● ●</span> Practice terminal</div>
      <div className="practice-body">
        <div className="practice-log" role="log" aria-label="Command output">
          {history.map(({ command, reply }, index) => <div key={index} className="practice-entry">
            <code className="prompt">$ {command}</code>
            <pre>{reply}</pre>
          </div>)}
        </div>
        {finished ? <p className="practice-success" role="status">✓ You ran every step. Ready for the quiz?</p> : <form onSubmit={run}>
          <label htmlFor="practice-command">Step {step + 1} of {lesson.animationScript.length}</label>
          <div className="practice-input">
            <span className="prompt" aria-hidden="true">$</span>
            <input id="practice-command" value={input} onChange={event => setInput(event.target.value)} onKeyDown={recall} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="Type a command" aria-label={`Practice command, step ${step + 1} of ${lesson.animationScript.length}`} />
            <button className="primary" type="submit" disabled={!input.trim()}>Run</button>
          </div>
        </form>}
      </div>
    </div>
    <div className="practice-actions">
      {finished ? <a className="quiz-link" href="#quiz">Go to the quiz →</a> : <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Show hint'}</button>}
      <button type="button" onClick={() => {
        setStep(0); setInput(''); setHint(false); setHistory([]); setHistoryIndex(0); setFinished(false); setDraft('');
      }}>Reset terminal</button>
    </div>
    {hint && <p className="practice-hint">Type <code>{target.command}</code> and press Enter.</p>}
  </section>;
}
