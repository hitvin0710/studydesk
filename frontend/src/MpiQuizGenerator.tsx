import { useEffect, useMemo, useState } from "react";
import { mpiQuestionBank } from "./mpiQuestionBank";

type Difficulty = "Easy" | "Medium" | "Hard";
type QuizQuestion = { id: string; prompt: string; difficulty: Difficulty; source: string; marks: number; topic: string };

const topicDefinitions: { id: string; name: string; sourceIds: number[]; filter: RegExp }[] = [
  { id: "arithmetic", name: "Signed arithmetic and flags", sourceIds: [3], filter: /add|sub|sbb|adc|cmp|and|or|xor|not|neg|mul|div|carry|overflow|flag|arithmetic|signed|unsigned/i },
  { id: "addressing", name: "8086 addressing modes", sourceIds: [3], filter: /address|operand|effective|segment|offset|direct|indirect|based|indexed|memory reference/i },
  { id: "encoding", name: "Instruction encoding and decoding", sourceIds: [3, 4], filter: /opcode|encoding|machine code|instruction|mod.?reg|r\/m|decode|assembler|prefix/i },
  { id: "control", name: "Jumps, loops, shifts and rotates", sourceIds: [4], filter: /jump|loop|branch|shift|rotate|rcl|rcr|sar|shr|shl|conditional/i },
  { id: "memory", name: "Memory interfacing and address decoding", sourceIds: [6], filter: /memory|address|decoder|ram|rom|bank|latch|map|interfac/i },
  { id: "peripherals", name: "8255 PPI and interrupts", sourceIds: [8, 9], filter: /8255|8259|8254|interrupt|vector|isr|ppi|peripheral|control word|port/i },
] as const;

const difficultyOrder: Difficulty[] = ["Easy", "Medium", "Hard"];

function makeTopicBank(topic: typeof topicDefinitions[number]): QuizQuestion[] {
  const all = mpiQuestionBank.filter((q) => topic.sourceIds.includes(q.topicId));
  const matched = all.filter((q) => topic.filter.test(q.text));
  const pool = [...matched, ...all.filter((q) => !matched.includes(q))];
  const output: QuizQuestion[] = [];
  for (const difficulty of difficultyOrder) {
    const wanted = difficulty === "Easy" ? 15 : difficulty === "Medium" ? 20 : 15;
    const candidates = pool.filter((q) => q.difficulty === difficulty);
    const selected = candidates.slice(0, wanted);
    selected.forEach((q) => output.push({
      id: `${topic.id}-${q.topicId}-${q.number}`,
      prompt: q.text,
      difficulty,
      source: q.sourceTag,
      marks: 0,
      topic: topic.name,
    }));
  }
  return output;
}

const topicBanks = topicDefinitions.map((topic) => ({ ...topic, questions: makeTopicBank(topic) }));

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MpiQuizGenerator() {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([topicDefinitions[0].id]);
  const [difficulty, setDifficulty] = useState("Mixed");
  const [paper, setPaper] = useState<QuizQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const available = useMemo(() => topicBanks
    .filter((topic) => selectedTopics.includes(topic.id))
    .flatMap((topic) => topic.questions)
    .filter((q) => difficulty === "Mixed" || q.difficulty === difficulty), [selectedTopics, difficulty]);

  useEffect(() => {
    if (!started || submitted || secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [started, submitted, secondsLeft]);

  useEffect(() => {
    if (started && secondsLeft === 0) setSubmitted(true);
  }, [started, secondsLeft]);

  function generate() {
    if (!selectedTopics.length || available.length < 2) return;
    const selected = shuffled(available).slice(0, 2).map((q, index) => ({ ...q, marks: index === 0 ? 6 : 4.5 }));
    setPaper(selected);
    setAnswers({});
    setSecondsLeft(30 * 60);
    setStarted(false);
    setSubmitted(false);
  }

  const time = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;
  const totalQuestions = topicBanks.reduce((sum, topic) => sum + topic.questions.length, 0);

  return <div className="simple-section mpi-quiz-page">
    <div className="section-heading"><div><p className="simple-kicker">CS F241 · PRACTICE ASSESSMENT</p><h2>MPI Quiz Generator</h2><p>Build a topic-focused paper in the same written, multi-part style as your uploaded quiz.</p></div><span>{totalQuestions} questions in topic banks</span></div>
    {!paper && <section className="mpi-quiz-setup">
      <h3>Choose topics</h3>
      <p>Only questions from the topics you select will be used.</p>
      <div className="mpi-quiz-topic-grid">
        {topicBanks.map((topic) => <label className="mpi-quiz-topic" key={topic.id}>
          <input type="checkbox" checked={selectedTopics.includes(topic.id)} onChange={(e) => setSelectedTopics((current) => e.target.checked ? [...current, topic.id] : current.filter((id) => id !== topic.id))}/>
          <span><strong>{topic.name}</strong><small>{topic.questions.length} questions · 15 Easy / 20 Medium / 15 Hard</small></span>
        </label>)}
      </div>
      <label className="mpi-quiz-difficulty">Difficulty
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option>Mixed</option><option>Easy</option><option>Medium</option><option>Hard</option>
        </select>
      </label>
      <div className="mpi-quiz-format"><strong>Paper pattern</strong><span>Q1 · 6 marks</span><span>Q2 · 4.5 marks</span><span>Duration · 30 minutes</span><span>Total · 10.5 marks</span></div>
      <button className="primary-action" disabled={!selectedTopics.length || available.length < 2} onClick={generate}>Generate quiz</button>
      <p className="mpi-quiz-note">The bank uses the supplied MPI question collection, organized into six independent practice topics. Some source questions may be relevant to more than one topic.</p>
    </section>}
    {paper && <section className="mpi-quiz-paper">
      <div className="mpi-quiz-paper-head"><div><p className="simple-kicker">CS F241 · QUIZ</p><h3>Microprocessors and Interfacing</h3><p>{selectedTopics.map((id) => topicDefinitions.find((t) => t.id === id)?.name).join(" · ")}</p></div>
        <div className={secondsLeft <= 300 ? "mpi-quiz-timer warning" : "mpi-quiz-timer"}><small>TIME REMAINING</small><strong>{time}</strong></div>
      </div>
      {!started && !submitted && <div className="mpi-quiz-start"><p>When you start, the 30-minute timer begins. Answer in the spaces provided; this is a written-response practice quiz.</p><button className="primary-action" onClick={() => setStarted(true)}>Start timer</button></div>}
      {paper.map((q, index) => <article className="mpi-quiz-question" key={q.id}>
        <div className="mpi-quiz-question-head"><strong>Q{index + 1}.</strong><span>{q.marks} marks</span><small>{q.difficulty}</small></div>
        <p>{q.prompt}</p>
        <label>Your answer<textarea rows={6} disabled={!started || submitted} value={answers[q.id] ?? ""} onChange={(e) => setAnswers((current) => ({ ...current, [q.id]: e.target.value }))} placeholder="Write your working and final answer here…"/></label>
      </article>)}
      {started && !submitted && <button className="primary-action" onClick={() => setSubmitted(true)}>Submit quiz</button>}
      {submitted && <div className="mpi-quiz-submitted"><strong>Quiz submitted</strong><p>You attempted {Object.values(answers).filter((answer) => answer.trim()).length} of 2 questions. Review your working against your course material; written answers are not automatically graded.</p><button className="primary-action" onClick={() => setPaper(null)}>Generate another quiz</button></div>}
    </section>}
  </div>;
}
