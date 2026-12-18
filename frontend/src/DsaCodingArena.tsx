import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import type { DsaPracticeQuestion } from "./data/dsaPracticeBank";
import { getDsaJudgeCoverage, listDsaSubmissions, runDsaCode, submitDsaSolution } from "./services/api";

type Props = { question: DsaPracticeQuestion; onBack: () => void };

const STARTER = `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    // Read input from stdin and print your answer to stdout.

    return 0;
}
`;

const C_KEYWORDS = new Set([
  "auto", "break", "case", "char", "const", "continue", "default", "do",
  "double", "else", "enum", "extern", "float", "for", "goto", "if",
  "inline", "int", "long", "register", "restrict", "return", "short",
  "signed", "sizeof", "static", "struct", "switch", "typedef", "union",
  "unsigned", "void", "volatile", "while", "_Bool", "_Complex",
]);

function highlightLine(line: string): ReactNode[] {
  const pattern = /(\/\/.*$|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#\s*[a-zA-Z_]+|\b(?:auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|restrict|return|short|signed|sizeof|static|struct|switch|typedef|union|unsigned|void|volatile|while|_Bool|_Complex)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\())/g;
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const match of line.matchAll(pattern)) {
    const value = match[0];
    const index = match.index ?? 0;
    if (index > cursor) parts.push(line.slice(cursor, index));
    const type = value.startsWith("//") || value.startsWith("/*") ? "comment"
      : value.startsWith('"') || value.startsWith("'") ? "string"
      : value.startsWith("#") ? "directive"
      : /^\d/.test(value) ? "number"
      : C_KEYWORDS.has(value) ? "keyword" : "function";
    parts.push(<span className={`c-token-${type}`} key={`${index}-${value}`}>{value}</span>);
    cursor = index + value.length;
  }
  if (cursor < line.length) parts.push(line.slice(cursor));
  return parts.length ? parts : [" "];
}

export function DsaCodingArena({ question, onBack }: Props) {
  const storageKey = `studydesk-c17-${question.id}`;
  const [code, setCode] = useState(() => {
    try { return localStorage.getItem(storageKey) ?? STARTER; } catch { return STARTER; }
  });
  const [stdin, setStdin] = useState("");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [judging, setJudging] = useState(false);
  const [judgeResult, setJudgeResult] = useState<{ verdict: string; passed: number; total: number; duration_ms: number; message: string } | null>(null);
  const [judgeCoverage, setJudgeCoverage] = useState<{ supported_problem_ids: string[]; supported_count: number; status: string } | null>(null);
  const [submissionHistory, setSubmissionHistory] = useState<{ id: number; problem_id: string; verdict: string; passed: number; total: number; duration_ms: number; created_at: string }[]>([]);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCode(() => {
      try { return localStorage.getItem(storageKey) ?? STARTER; } catch { return STARTER; }
    });
    setStdin("");
    setStdout("");
    setStderr("");
    setError("");
    setDuration(null);
    setExitCode(null);
    setJudgeResult(null);
    void getDsaJudgeCoverage().then(setJudgeCoverage).catch(() => setJudgeCoverage(null));
    void listDsaSubmissions().then(setSubmissionHistory).catch(() => setSubmissionHistory([]));
  }, [storageKey]);

  function saveCode() {
    try {
      localStorage.setItem(storageKey, code);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    } catch {
      setError("Could not save code in this browser.");
    }
  }

  async function copyCode() {
    try { await navigator.clipboard.writeText(code); setSaved(false); }
    catch { setError("Clipboard access was blocked by the browser."); }
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + "    " + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    } else if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void run();
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      saveCode();
    }
  }

  async function run() {
    setRunning(true);
    setError("");
    setStdout("");
    setStderr("");
    setExitCode(null);
    setTimedOut(false);
    setDuration(null);
    try {
      const result = await runDsaCode({ language: "c", code, stdin });
      setStdout(result.stdout);
      setStderr(result.stderr);
      setExitCode(result.exit_code);
      setTimedOut(result.timed_out);
      setDuration(result.duration_ms);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Execution failed.");
    } finally {
      setRunning(false);
    }
  }

  async function submit() {
    setJudging(true);
    setError("");
    setJudgeResult(null);
    try {
      const result = await submitDsaSolution({ problem_id: question.id, code });
      setJudgeResult(result);
      void listDsaSubmissions().then(setSubmissionHistory).catch(() => undefined);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Submission failed.");
    } finally {
      setJudging(false);
    }
  }

  const lines = code.split("\n");

  return <div className="simple-section dsa-arena-page dsa-c17-page">
    <button className="dsa-back-to-chapters" onClick={onBack}>← Back to DSA Practice</button>
    <header className="dsa-arena-header dsa-c17-header">
      <div>
        <p className="simple-kicker">{question.platform} · {question.difficulty} · DSA CODING ARENA</p>
        <h2>{question.title}</h2>
        <p>Write, compile and run your C solution in an isolated container.</p>
      </div>
      <a href={question.url} target="_blank" rel="noreferrer">Problem statement ↗</a>
    </header>

    <div className="dsa-c17-toolbar">
      <div className="dsa-c17-language"><span className="dsa-c17-language-dot" /> C <span className="dsa-c17-version">C17 · GCC 14</span></div>
      <div className="dsa-c17-toolbar-actions">
        <button type="button" onClick={() => { setCode(STARTER); setError(""); }}>Reset</button>
        <button type="button" onClick={() => void copyCode()}>Copy code</button>
        <button type="button" onClick={saveCode}>{saved ? "Saved" : "Save draft"}</button>
        <button type="button" className="dsa-c17-run" onClick={() => void run()} disabled={running || !code.trim()}>{running ? "Compiling…" : "▶ Run code"} <kbd>⌘ ↵</kbd></button>
        <button type="button" className="dsa-c17-submit" onClick={() => void submit()} disabled={judging || running || !code.trim()}>{judging ? "Judging…" : "Submit"}</button>
      </div>
    </div>

    <div className="dsa-c17-workspace">
      <section className="dsa-editor-panel dsa-c17-editor-panel">
        <div className="dsa-panel-title"><strong><span className="dsa-c-file-icon">C</span> main.c</strong><span>{lines.length} lines · UTF-8</span></div>
        <div className="dsa-c17-editor">
          <div className="dsa-c17-gutter" ref={gutterRef} aria-hidden="true">
            {lines.map((_, index) => <div key={index}>{index + 1}</div>)}
          </div>
          <div className="dsa-c17-code-surface">
            <pre className="dsa-c17-highlight" ref={highlightRef} aria-hidden="true">{lines.map((line, index) => <div className="dsa-c17-code-line" key={index}>{highlightLine(line)}</div>)}</pre>
            <textarea
              ref={editorRef}
              className="dsa-c17-textarea"
              aria-label="C17 code editor"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              wrap="off"
              value={code}
              onChange={(event) => { setCode(event.target.value); setSaved(false); }}
              onKeyDown={handleEditorKeyDown}
              onScroll={(event) => {
                if (highlightRef.current) {
                  highlightRef.current.scrollTop = event.currentTarget.scrollTop;
                  highlightRef.current.scrollLeft = event.currentTarget.scrollLeft;
                }
                if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop;
              }}
            />
          </div>
        </div>
        <div className="dsa-c17-statusbar"><span>C17</span><span>Spaces: 4</span><span>⌘↵ Run</span><span>⌘S Save</span><span className="dsa-c17-status-spacer" />{saved ? "Draft saved locally" : "Local draft"}</div>
      </section>

      <aside className="dsa-c17-side">
        <section className="dsa-io-panel dsa-c17-input-panel">
          <div className="dsa-panel-title"><strong>Custom input</strong><span>stdin</span></div>
          <textarea className="dsa-stdin-editor" value={stdin} onChange={(event) => setStdin(event.target.value)} placeholder={"Paste input here…\nExample: 5 10"} spellCheck={false} />
          {question.id === "hashing:lc-two-sum" && <small className="dsa-judge-contract">Two Sum judge format: n, then n space-separated integers, then target. Print the two zero-based indices (either order).</small>}
        </section>
        <section className="dsa-io-panel dsa-output-panel dsa-c17-output-panel">
          <div className="dsa-panel-title"><strong>Execution result</strong><span>{duration === null ? "Not run" : `${duration} ms`}</span></div>
          {error && <pre className="dsa-run-error">{error}</pre>}
          {judgeResult && <div className={`dsa-judge-result ${judgeResult.verdict === "Accepted" ? "accepted" : "rejected"}`}><strong>{judgeResult.verdict}</strong><span>{judgeResult.passed}/{judgeResult.total} hidden tests passed · {judgeResult.duration_ms} ms</span><small>{judgeResult.message}</small></div>}
          {!error && <>
            <pre className="dsa-run-output">{stdout || (stderr ? "" : "Your program output will appear here.")}</pre>
            {stderr && <pre className="dsa-run-error">{stderr}</pre>}
            {exitCode !== null && <small className={exitCode === 0 && !stderr ? "dsa-run-status success" : "dsa-run-status fail"}>{timedOut ? "Time limit exceeded" : exitCode === 0 && !stderr ? "✓ Finished successfully" : "Compilation / runtime error"} · exit code {exitCode}</small>}
          </>}
        </section>
        <div className="dsa-c17-shortcuts"><strong>Editor shortcuts</strong><span><kbd>Tab</kbd> Indent 4 spaces</span><span><kbd>⌘ ↵</kbd> Run code</span><span><kbd>⌘ S</kbd> Save draft locally</span></div>
      </aside>
    </div>
    <section className="dsa-judge-coverage"><div><strong>Judge coverage</strong><span>{judgeCoverage ? `${judgeCoverage.supported_count} configured problem${judgeCoverage.supported_count === 1 ? "" : "s"} · ${judgeCoverage.status}` : "Coverage unavailable"}</span></div><p>{judgeCoverage?.supported_problem_ids.includes(question.id) ? "This problem has a configured hidden-test contract." : "This problem is not yet configured for automatic judging. Run code with custom input while its adapter is pending."}</p>{submissionHistory.length > 0 && <div className="dsa-submission-history"><strong>Recent submissions</strong>{submissionHistory.slice(0, 5).map((item) => <div key={item.id}><span>{item.problem_id}</span><b>{item.verdict}</b><small>{item.passed}/{item.total} · {item.duration_ms} ms</small></div>)}</div>}</section>
    <p className="dsa-arena-security-note">C17 programs are compiled with GCC 14 and run in an isolated Docker container with no network access, resource limits and a time limit. Custom stdin is supported. Automatic Submit is enabled only for problems listed in Judge coverage. Hidden tests and expected answers remain server-side; other problems stay Run-only until validated adapters are added.</p>
  </div>;
}
