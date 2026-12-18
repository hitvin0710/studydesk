import { useState } from "react";
import type { DsaPracticeQuestion } from "./data/dsaPracticeBank";
import { runDsaCode } from "./services/api";

type Language = "python" | "cpp";
type Props = { question: DsaPracticeQuestion; onBack: () => void };

const STARTERS: Record<Language, string> = {
  python: "def solve():\n    # Read input from stdin and write the answer to stdout\n    pass\n\nif __name__ == \"__main__\":\n    solve()\n",
  cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    return 0;\n}\n",
};

export function DsaCodingArena({ question, onBack }: Props) {
  const [language, setLanguage] = useState<Language>("python");
  const [code, setCode] = useState(STARTERS.python);
  const [stdin, setStdin] = useState("");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  function changeLanguage(next: Language) {
    setLanguage(next);
    setCode(STARTERS[next]);
    setStdout("");
    setStderr("");
    setError("");
  }

  async function run() {
    setRunning(true);
    setError("");
    setStdout("");
    setStderr("");
    setExitCode(null);
    setTimedOut(false);
    try {
      const result = await runDsaCode({ language, code, stdin });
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

  return <div className="simple-section dsa-arena-page">
    <button className="dsa-back-to-chapters" onClick={onBack}>← Back to DSA Practice</button>
    <header className="dsa-arena-header">
      <div><p className="simple-kicker">{question.platform} · {question.difficulty} · CODING WORKSPACE</p><h2>{question.title}</h2><p>Write and run your solution locally in an isolated container.</p></div>
      <a href={question.url} target="_blank" rel="noreferrer">View original problem ↗</a>
    </header>
    <div className="dsa-arena-toolbar">
      <label>Language<select value={language} onChange={(event) => changeLanguage(event.target.value as Language)}><option value="python">Python 3.12</option><option value="cpp">C++17</option></select></label>
      <button className="primary" onClick={() => void run()} disabled={running || !code.trim()}>{running ? "Running…" : "▶ Run code"}</button>
    </div>
    <div className="dsa-arena-layout">
      <section className="dsa-editor-panel"><div className="dsa-panel-title"><strong>Code editor</strong><span>{language === "python" ? "main.py" : "main.cpp"}</span></div><textarea className="dsa-code-editor" aria-label="Code editor" spellCheck={false} value={code} onChange={(event) => setCode(event.target.value)} /></section>
      <aside className="dsa-io-column">
        <section className="dsa-io-panel"><div className="dsa-panel-title"><strong>Custom input (stdin)</strong><span>Editable</span></div><textarea className="dsa-stdin-editor" value={stdin} onChange={(event) => setStdin(event.target.value)} placeholder={"Example:\n5\n1 2 3 4 5"} /></section>
        <section className="dsa-io-panel dsa-output-panel"><div className="dsa-panel-title"><strong>Output</strong>{#if false}<span />{/if}<span>{duration === null ? "Waiting to run" : duration + " ms"}</span></div>
          {error && <pre className="dsa-run-error">{error}</pre>}
          {!error && <><pre className="dsa-run-output">{stdout || (stderr ? "" : "Run your code to see output here.")}</pre>{stderr && <pre className="dsa-run-error">{stderr}</pre>}{exitCode !== null && <small className={exitCode === 0 && !stderr ? "dsa-run-status success" : "dsa-run-status fail"}>{timedOut ? "Time limit exceeded" : exitCode === 0 ? "Process finished" : "Runtime / compile error"} · exit code {exitCode}</small>}</>}
        </section>
      </aside>
    </div>
    <p className="dsa-arena-security-note">Execution is isolated in Docker with no network access, capped memory/CPU and a time limit. This first integration runs your supplied stdin; hidden judge cases and automatic verdicts are not yet available because the existing LeetCode/Codeforces links do not contain their private test data.</p>
  </div>;
}
