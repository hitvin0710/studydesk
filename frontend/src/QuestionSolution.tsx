import { useState } from "react";
import { streamQuestionSolution } from "./services/api";

type Props = {
  question: string;
  expectedAnswer?: string;
  explanation?: string;
  studentAnswer?: string;
  subject?: string;
  model: string;
  compact?: boolean;
};

export function QuestionSolution({ question, expectedAnswer, explanation, studentAnswer, subject, model, compact = false }: Props) {
  const [solution, setSolution] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function explain() {
    if (!model) {
      setError("Start Ollama and install a local chat model to get a worked solution.");
      return;
    }
    setBusy(true);
    setError("");
    setSolution("");
    try {
      await streamQuestionSolution({
        question, expected_answer: expectedAnswer, explanation,
        student_answer: studentAnswer, subject, model,
      }, (token) => {
        setSolution((current) => {
          const combined = current + token;
          const errorMarker = "[StudyDesk stream error:";
          const errorAt = combined.indexOf(errorMarker);
          if (errorAt >= 0) {
            setError(combined.slice(errorAt).replace(/^\\s*\\[StudyDesk stream error:\s*/, "").replace(/\\]$/, ""));
            return combined.slice(0, errorAt).trimEnd();
          }
          return combined;
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate the solution.");
    } finally {
      setBusy(false);
    }
  }

  return <div className={compact ? "question-solution compact" : "question-solution"}>
    <button type="button" className="secondary-action" onClick={() => solution ? setSolution("") : void explain()} disabled={busy}>
      {busy ? "Generating…" : solution ? "Hide worked solution" : "Explain with Qwen"}
    </button>
    {error && <p role="alert" className="question-solution-error">{error}</p>}
    {solution && <div className="question-solution-output"><strong>Worked solution · {model}</strong><div className="question-solution-markdown">{solution}</div></div>}
  </div>;
}
