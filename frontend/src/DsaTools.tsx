import { useEffect, useMemo, useState } from "react";
import { dsaPracticeTopics } from "./data/dsaPracticeBank";

type MasteryProps = { completedIds: string[] };

export function DsaMasteryTracker({ completedIds }: MasteryProps) {
  const rows = useMemo(() => dsaPracticeTopics.map((topic) => {
    const done = topic.questions.filter((question) => completedIds.includes(question.id));
    const easy = done.filter((question) => question.difficulty === "Easy").length;
    const medium = done.filter((question) => question.difficulty === "Medium").length;
    const hard = done.filter((question) => question.difficulty === "Hard").length;
    const rate = Math.round(done.length / topic.questions.length * 100);
    const level = rate >= 80 ? "Mastered" : rate >= 50 ? "Strong" : rate >= 25 ? "Developing" : "Needs work";
    return { ...topic, done: done.length, rate, level, easy, medium, hard };
  }), [completedIds]);
  const solved = rows.reduce((sum, row) => sum + row.done, 0);
  const total = rows.reduce((sum, row) => sum + row.questions.length, 0);
  const overall = Math.round(solved / total * 100);
  const next = [...rows].sort((a, b) => a.rate - b.rate)[0];

  return <div className="simple-section dsa-tool-page">
    <div className="dsa-tool-hero"><div><p className="simple-kicker">CS F211 · PERFORMANCE</p><h2>DSA mastery tracker</h2><p>Mastery is calculated from problems you mark solved in DSA Practice. Build consistent coverage across every topic instead of relying on one overall score.</p></div><div className="dsa-tool-score"><strong>{overall}%</strong><small>OVERALL COVERAGE</small><span>{solved} of {total} solved</span></div></div>
    <div className="dsa-mastery-stats"><article><small>PROBLEMS SOLVED</small><strong>{solved}<span> / {total}</span></strong></article><article><small>TOPICS MASTERED</small><strong>{rows.filter((row) => row.rate >= 80).length}<span> / {rows.length}</span></strong></article><article><small>TOPICS TO BUILD</small><strong>{rows.filter((row) => row.rate < 50).length}<span> topics</span></strong></article></div>
    <section className="dsa-tool-panel"><div className="dsa-tool-panel-heading"><div><p className="simple-kicker">TOPIC BREAKDOWN</p><h3>Where you stand</h3></div><span>Mastery threshold: 80%</span></div>
      <div className="dsa-mastery-list">{rows.map((row) => <article className="dsa-mastery-row" key={row.id}><div className="dsa-mastery-row-title"><strong>{row.title}</strong><span className={"mastery-level " + row.level.toLowerCase().replace(" ", "-")}>{row.level}</span></div><div className="dsa-mastery-bar"><i style={{ width: row.rate + "%" }} /></div><div className="dsa-mastery-meta"><span>{row.done}/{row.questions.length} solved · {row.rate}%</span><span>E {row.easy} · M {row.medium} · H {row.hard}</span></div></article>)}</div>
    </section>
    <div className="dsa-next-focus"><div><p className="simple-kicker">RECOMMENDED NEXT FOCUS</p><strong>{next.title}</strong><p>{next.done} of {next.questions.length} completed. Aim for 80% coverage before considering this topic mastered.</p></div><span>{next.rate}%</span></div>
    <p className="dsa-tool-note">This tracker measures completed practice coverage, not verified platform submissions or exam proficiency. Mark a problem solved only after you can explain and reproduce the solution.</p>
  </div>;
}

type ExamQuestion = { topic: string; prompt: string; choices: string[]; answer: number; explanation: string };
const examQuestions: ExamQuestion[] = [
  { topic: "Asymptotic analysis", prompt: "Which function grows fastest as n approaches infinity?", choices: ["n log n", "n²", "2ⁿ", "n³"], answer: 2, explanation: "An exponential function eventually outgrows every fixed-degree polynomial." },
  { topic: "Asymptotic analysis", prompt: "What is the time complexity of binary search on a sorted array?", choices: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 1, explanation: "Each comparison halves the remaining search interval." },
  { topic: "Sorting", prompt: "What is the worst-case time complexity of merge sort?", choices: ["O(n)", "O(log n)", "O(n log n)", "O(n²)"], answer: 2, explanation: "There are log n merge levels and O(n) work per level." },
  { topic: "Sorting", prompt: "Which sorting algorithm is stable in its standard implementation?", choices: ["Heap sort", "Merge sort", "Selection sort", "Quick sort"], answer: 1, explanation: "A stable merge chooses the left item first when keys are equal." },
  { topic: "Order statistics", prompt: "Quickselect has what expected time complexity?", choices: ["O(log n)", "O(n)", "O(n log n)", "O(n² log n)"], answer: 1, explanation: "With a typical pivot, only one partition side is processed on average." },
  { topic: "Stacks and queues", prompt: "Which data structure is most suitable for checking balanced parentheses?", choices: ["Queue", "Stack", "Min-heap", "Hash table only"], answer: 1, explanation: "The most recently opened bracket must be matched first: LIFO." },
  { topic: "Trees and heaps", prompt: "What is the height of a complete binary heap with n nodes?", choices: ["Θ(1)", "Θ(log n)", "Θ(n)", "Θ(n log n)"], answer: 1, explanation: "A complete binary tree has logarithmic height." },
  { topic: "Hashing", prompt: "In separate chaining, what does the load factor represent?", choices: ["Buckets divided by keys", "Keys divided by buckets", "Maximum key value", "Number of collisions only"], answer: 1, explanation: "The load factor α is the number of stored keys divided by table capacity." },
  { topic: "Greedy and DP", prompt: "What is the defining property used to justify a greedy algorithm?", choices: ["Every subproblem is independent", "A locally optimal choice can lead to a global optimum", "It always uses recursion", "It sorts the input first"], answer: 1, explanation: "A greedy-choice property or exchange argument is needed to establish correctness." },
  { topic: "Dynamic programming", prompt: "Which pair is central to formulating a dynamic programming solution?", choices: ["Pivot and partition", "State and recurrence", "Queue and stack", "Hash and collision"], answer: 1, explanation: "Define a state, transition/recurrence, base cases and evaluation order." },
  { topic: "Graphs", prompt: "Which algorithm finds shortest paths from one source with non-negative edge weights?", choices: ["DFS", "Kruskal", "Dijkstra", "Topological sort"], answer: 2, explanation: "Dijkstra repeatedly finalizes the closest unsettled vertex; edge weights must be non-negative." },
  { topic: "Graphs", prompt: "Which algorithm is commonly used to find a minimum spanning tree?", choices: ["Kruskal", "BFS", "Bellman-Ford", "Floyd-Warshall"], answer: 0, explanation: "Kruskal sorts edges and adds an edge when it joins two different components." },
];

export function DsaExamSimulator() {
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [submitted, setSubmitted] = useState(false);
  const [lastResult, setLastResult] = useState<{ score: number; total: number; date: string } | null>(() => {
    try { return JSON.parse(localStorage.getItem("studydesk-dsa-exam-result") ?? "null") as { score: number; total: number; date: string } | null; }
    catch { return null; }
  });
  const score = examQuestions.reduce((sum, question, index) => sum + (answers[index] === question.answer ? 1 : 0), 0);
  const attempted = Object.keys(answers).length;

  useEffect(() => {
    if (!started || submitted || secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [started, submitted, secondsLeft]);

  useEffect(() => {
    if (started && secondsLeft === 0 && !submitted) setSubmitted(true);
  }, [started, secondsLeft, submitted]);

  useEffect(() => {
    if (!submitted) return;
    const result = { score, total: examQuestions.length, date: new Date().toISOString() };
    setLastResult(result);
    localStorage.setItem("studydesk-dsa-exam-result", JSON.stringify(result));
  }, [submitted, score]);

  function begin() { setAnswers({}); setCurrent(0); setSecondsLeft(15 * 60); setSubmitted(false); setStarted(true); }
  function formatTime(value: number) { return Math.floor(value / 60).toString().padStart(2, "0") + ":" + (value % 60).toString().padStart(2, "0"); }

  if (!started) return <div className="simple-section dsa-tool-page">
    <div className="dsa-tool-hero"><div><p className="simple-kicker">CS F211 · TIMED ASSESSMENT</p><h2>DSA exam simulator</h2><p>Attempt a timed mixed-topic assessment with instant scoring, explanations and a review of every answer.</p></div><div className="dsa-tool-score"><strong>15:00</strong><small>TIME LIMIT</small><span>{examQuestions.length} questions</span></div></div>
    <section className="dsa-tool-panel dsa-exam-start"><p className="simple-kicker">MOCK TEST 01</p><h3>Core DSA concepts</h3><div className="dsa-exam-facts"><span>12 MCQs</span><span>15 minutes</span><span>1 mark each</span><span>No negative marking</span></div><p>Questions cover asymptotic analysis, sorting, order statistics, linear structures, trees, hashing, greedy algorithms, dynamic programming and graphs.</p><button className="primary-action" onClick={begin}>Start exam</button>{lastResult && <div className="dsa-last-result"><strong>Previous attempt: {lastResult.score}/{lastResult.total}</strong><span>{new Date(lastResult.date).toLocaleString()}</span></div>}</section>
  </div>;

  const question = examQuestions[current];
  return <div className="simple-section dsa-tool-page">
    <div className="dsa-exam-topline"><div><p className="simple-kicker">MOCK TEST 01 · CORE DSA</p><h2>{submitted ? "Exam results" : "DSA exam simulator"}</h2></div><div className={"dsa-exam-clock " + (secondsLeft < 120 ? "warning" : "")}><small>TIME LEFT</small><strong>{formatTime(secondsLeft)}</strong></div></div>
    {!submitted ? <section className="dsa-tool-panel">
      <div className="dsa-exam-progress"><span>Question {current + 1} of {examQuestions.length}</span><span>{attempted} answered</span></div><div className="dsa-exam-progress-track"><i style={{ width: ((current + 1) / examQuestions.length * 100) + "%" }} /></div>
      <p className="dsa-exam-topic">{question.topic}</p><h3 className="dsa-exam-prompt">{question.prompt}</h3>
      <div className="dsa-exam-options">{question.choices.map((choice, index) => <button key={choice} className={answers[current] === index ? "selected" : ""} onClick={() => setAnswers((old) => ({ ...old, [current]: index }))}><span>{String.fromCharCode(65 + index)}</span>{choice}</button>)}</div>
      <div className="dsa-exam-controls"><button className="secondary-action" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}>Previous</button><div><button className="secondary-action" onClick={() => setCurrent((value) => Math.min(examQuestions.length - 1, value + 1))} disabled={current === examQuestions.length - 1}>Next</button><button className="primary-action" onClick={() => setSubmitted(true)}>Submit exam</button></div></div>
    </section> : <section className="dsa-tool-panel">
      <div className="dsa-exam-result-score"><strong>{score}/{examQuestions.length}</strong><span>{Math.round(score / examQuestions.length * 100)}% score · {score >= 10 ? "Strong performance" : score >= 7 ? "Good attempt" : "Review recommended"}</span></div>
      {examQuestions.map((item, index) => <article className="dsa-exam-review" key={item.prompt}><div><strong>Q{index + 1}. {item.prompt}</strong><span className={answers[index] === item.answer ? "review-correct" : "review-wrong"}>{answers[index] === item.answer ? "Correct" : "Incorrect / unanswered"}</span></div><p>Your answer: {answers[index] === undefined ? "Not answered" : item.choices[answers[index]]}</p><p>Correct answer: <strong>{item.choices[item.answer]}</strong></p><small>{item.explanation}</small></article>)}
      <button className="primary-action" onClick={() => setStarted(false)}>Back to exam overview</button><button className="secondary-action" onClick={begin}>Retake exam</button>
    </section>}
  </div>;
}

type VisualStep = { values: number[]; active: number[]; message: string };
const sampleValues = [8, 3, 6, 1, 9, 4, 2];
function makeTrace(kind: string, input: number[], target: number): VisualStep[] {
  const values = [...input];
  const steps: VisualStep[] = [{ values: [...values], active: [], message: "Initial array. Step through the algorithm to see how the data changes." }];
  if (kind === "binary") {
    values.sort((a, b) => a - b);
    steps.push({ values: [...values], active: [], message: "Binary search requires sorted data. The array is sorted before searching." });
    let low = 0, high = values.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      steps.push({ values: [...values], active: [low, mid, high], message: `Compare target ${target} with middle value ${values[mid]} at index ${mid}.` });
      if (values[mid] === target) { steps.push({ values: [...values], active: [mid], message: `Found ${target} at index ${mid}.` }); return steps; }
      if (values[mid] < target) { low = mid + 1; steps.push({ values: [...values], active: [low, high], message: "Target is larger. Discard the left half." }); }
      else { high = mid - 1; steps.push({ values: [...values], active: [low, high], message: "Target is smaller. Discard the right half." }); }
    }
    steps.push({ values: [...values], active: [], message: `Target ${target} is not present in the array.` });
    return steps;
  }
  if (kind === "bubble") {
    for (let end = values.length - 1; end > 0; end--) for (let i = 0; i < end; i++) {
      steps.push({ values: [...values], active: [i, i + 1], message: `Compare ${values[i]} and ${values[i + 1]}.` });
      if (values[i] > values[i + 1]) { [values[i], values[i + 1]] = [values[i + 1], values[i]]; steps.push({ values: [...values], active: [i, i + 1], message: "Out of order: swap the adjacent elements." }); }
    }
  } else if (kind === "selection") {
    for (let i = 0; i < values.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < values.length; j++) { steps.push({ values: [...values], active: [min, j], message: `Compare current minimum ${values[min]} with ${values[j]}.` }); if (values[j] < values[min]) min = j; }
      [values[i], values[min]] = [values[min], values[i]];
      steps.push({ values: [...values], active: [i, min], message: `Place the smallest remaining value ${values[i]} at position ${i}.` });
    }
  } else {
    for (let i = 1; i < values.length; i++) {
      const key = values[i]; let j = i - 1;
      steps.push({ values: [...values], active: [i], message: `Take ${key} as the next key to insert into the sorted prefix.` });
      while (j >= 0 && values[j] > key) { values[j + 1] = values[j]; steps.push({ values: [...values], active: [j, j + 1], message: `Shift ${values[j]} one position to the right.` }); j--; }
      values[j + 1] = key; steps.push({ values: [...values], active: [j + 1], message: `Insert ${key} at index ${j + 1}.` });
    }
  }
  steps.push({ values: [...values], active: [], message: "Finished. The array is now sorted." });
  return steps;
}

export function DsaAlgorithmVisualizer() {
  const [algorithm, setAlgorithm] = useState("bubble");
  const [inputText, setInputText] = useState(sampleValues.join(", "));
  const [targetText, setTargetText] = useState("6");
  const [stepIndex, setStepIndex] = useState(0);
  const parsed = inputText.split(",").map((value) => Number(value.trim()));
  const validInput = parsed.length > 1 && parsed.length <= 12 && parsed.every(Number.isFinite);
  const trace = useMemo(() => {
    const input = inputText.split(",").map((value) => Number(value.trim()));
    const valid = input.length > 1 && input.length <= 12 && input.every(Number.isFinite);
    const target = Number(targetText);
    return makeTrace(algorithm, valid ? input : sampleValues, Number.isFinite(target) ? target : 0);
  }, [algorithm, inputText, targetText]);
  const step = trace[Math.min(stepIndex, trace.length - 1)];
  function changeAlgorithm(value: string) { setAlgorithm(value); setStepIndex(0); }
  function changeInput(value: string) { setInputText(value); setStepIndex(0); }
  return <div className="simple-section dsa-tool-page">
    <div className="dsa-tool-hero"><div><p className="simple-kicker">CS F211 · ALGORITHM LAB</p><h2>Interactive algorithm visualizer</h2><p>Choose an algorithm, provide a small input and move through every comparison, shift and swap. Use it to understand the execution trace before coding.</p></div><div className="dsa-tool-score"><strong>{stepIndex + 1}<span> / {trace.length}</span></strong><small>CURRENT STEP</small><span>{algorithm === "binary" ? "Search trace" : "Execution trace"}</span></div></div>
    <section className="dsa-tool-panel dsa-visualizer-panel">
      <div className="dsa-visualizer-controls"><label>Algorithm<select value={algorithm} onChange={(event) => changeAlgorithm(event.target.value)}><option value="bubble">Bubble sort</option><option value="selection">Selection sort</option><option value="insertion">Insertion sort</option><option value="binary">Binary search</option></select></label><label className="visualizer-array-input">Array (comma-separated)<input value={inputText} onChange={(event) => changeInput(event.target.value)} /></label>{algorithm === "binary" && <label>Target<input value={targetText} onChange={(event) => { setTargetText(event.target.value); setStepIndex(0); }} /></label>}<button className="secondary-action" onClick={() => { setInputText(sampleValues.join(", ")); setTargetText("6"); setStepIndex(0); }}>Reset input</button></div>
      {!validInput && <p className="dsa-visualizer-warning">Enter 2–12 valid numbers separated by commas. The sample array is shown until the input is valid.</p>}
      <div className="dsa-visualizer-stage"><div className="dsa-visualizer-bars">{step.values.map((value, index) => <div className="dsa-visualizer-item" key={index}><div className={"dsa-visualizer-bar " + (step.active.includes(index) ? "active" : "")} style={{ height: (Math.max(1, value - Math.min(...step.values) + 2) * 13) + "px" }}><strong>{value}</strong></div><small>{index}</small></div>)}</div></div>
      <div className="dsa-visualizer-message"><span>STEP {stepIndex + 1}</span><p>{step.message}</p></div>
      <div className="dsa-visualizer-navigation"><button className="secondary-action" disabled={stepIndex === 0} onClick={() => setStepIndex((value) => value - 1)}>← Previous</button><input aria-label="Step position" type="range" min="0" max={trace.length - 1} value={stepIndex} onChange={(event) => setStepIndex(Number(event.target.value))} /><button className="primary-action" disabled={stepIndex >= trace.length - 1} onClick={() => setStepIndex((value) => Math.min(trace.length - 1, value + 1))}>Next step →</button></div>
      <div className="dsa-visualizer-complexity"><span><strong>Bubble sort</strong> O(n²) average/worst</span><span><strong>Selection sort</strong> O(n²)</span><span><strong>Insertion sort</strong> O(n²), best O(n)</span><span><strong>Binary search</strong> O(log n)</span></div>
    </section>
  </div>;
}
