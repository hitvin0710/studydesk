import { Fragment, useState, type ReactNode } from "react";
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

function renderInline(text: string): ReactNode[] {
  const tokenPattern = /(\$\$?[^$]+\$\$?|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = `inline-${match.index}`;
    if (token.startsWith("$$") && token.endsWith("$$")) {
      nodes.push(<span className="qwen-math qwen-math-inline" key={key}>{`$ ${token.slice(2, -2).trim()} $`}</span>);
    } else if (token.startsWith("$") && token.endsWith("$")) {
      nodes.push(<span className="qwen-math qwen-math-inline" key={key}>{`${token.slice(1, -1).trim()}import { Fragment, useState, type ReactNode } from "react";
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

function renderInline(text: string): ReactNode[] {
  const tokenPattern = /(\$\$?[^$]+\$\$?|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = `inline-${match.index}`;
    if (token.startsWith("$$") && token.endsWith("$$")) {
      nodes.push(<span className="qwen-math qwen-math-inline" key={key}>{`$ ${token.slice(2, -2).trim()} $`}</span>);
    } else if (token.startsWith("$") && token.endsWith("$")) {
      nodes.push(<span className="qwen-math qwen-math-inline" key={key}>}</span>);
    } else if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*")) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function QwenFormattedText({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let code: string[] | null = null;
  let math: string[] | null = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(<p key={`p-${blocks.length}`}>{renderInline(paragraph.join(" "))}</p>);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      const ListTag = list.ordered ? "ol" : "ul";
      blocks.push(<ListTag key={`list-${blocks.length}`}>{list.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ListTag>);
      list = null;
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      flushParagraph(); flushList();
      if (code) {
        blocks.push(<pre key={`code-${index}`}><code>{code.join("\n")}</code></pre>);
        code = null;
      } else code = [];
      return;
    }
    if (code) { code.push(line); return; }
    if (trimmed === "$$") {
      flushParagraph(); flushList();
      if (math) {
        blocks.push(<div className="qwen-math qwen-math-display" key={`math-${index}`}>{`$\n${math.join("\n")}\n$`}</div>);
        math = null;
      } else math = [];
      return;
    }
    if (math) { math.push(line); return; }
    if (!trimmed) { flushParagraph(); flushList(); return; }

    const heading = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      const text = renderInline(heading[2]);
      if (level === 1) blocks.push(<h3 key={index}>{text}</h3>);
      else if (level === 2) blocks.push(<h4 key={index}>{text}</h4>);
      else blocks.push(<h5 key={index}>{text}</h5>);
      return;
    }
    const bullet = /^(?:[-*•])\s+(.+)$/.exec(trimmed);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (bullet || numbered) {
      flushParagraph();
      const ordered = Boolean(numbered);
      if (list && list.ordered !== ordered) flushList();
      if (!list) list = { ordered, items: [] };
      list.items.push((bullet || numbered)![1]);
      return;
    }
    flushList();
    paragraph.push(trimmed);
  });

  flushParagraph();
  flushList();
  if (code) blocks.push(<pre key="unfinished-code"><code>{code.join("\n")}</code></pre>);
  if (math) blocks.push(<div className="qwen-math qwen-math-display" key="unfinished-math">{math.join("\n")}</div>);
  return <div className="question-solution-markdown">{blocks.map((block, i) => <Fragment key={i}>{block}</Fragment>)}</div>;
}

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
            setError(combined.slice(errorAt + errorMarker.length).trim().replace(/\]$/, ""));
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
    {solution && <div className="question-solution-output">
      <strong>Worked solution · {model}</strong>
      <QwenFormattedText content={solution} />
    </div>}
  </div>;
}
