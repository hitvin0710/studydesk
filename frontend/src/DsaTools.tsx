import { useEffect, useMemo, useState } from "react";
import { dsaPracticeTopics } from "./data/dsaPracticeBank";
import { dsaExamBank, dsaExamWeights, type ExamQuestion } from "./data/dsaExamBank";
import { dsaTheoryBank, theoryChapters } from "./data/dsaTheoryBank";
import { QuestionSolution } from "./QuestionSolution";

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


const topicQuotas: Record<string, number> = Object.fromEntries(
  Object.entries(dsaExamWeights).map(([topicId, weight]) => [topicId, Math.round(weight / 5)])
);
function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function drawExam(): ExamQuestion[] {
  return shuffled(Object.entries(topicQuotas).flatMap(([topicId, count]) =>
    shuffled(dsaExamBank.filter((question) => question.topicId === topicId)).slice(0, count)
  ));
}
function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ").replace(/−/g, "-");
}
export function DsaExamSimulator({ model }: { model: string }) {
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState<"hard" | "theory">("hard");
  const [selectedChapter, setSelectedChapter] = useState("asymptotic");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [submitted, setSubmitted] = useState(false);
  const [lastResult, setLastResult] = useState<{ score: number; total: number; date: string } | null>(() => {
    try { return JSON.parse(localStorage.getItem("studydesk-dsa-exam-result") ?? "null") as { score: number; total: number; date: string } | null; }
    catch { return null; }
  });
  const score = questions.reduce((sum, question) =>
    sum + (normalizeAnswer(answers[question.id] ?? "") === normalizeAnswer(question.answer) ? 1 : 0), 0);
  const attempted = Object.values(answers).filter((value) => value.trim().length > 0).length;
  const topicResults = mode === "theory"
    ? [{ topicId: selectedChapter, topic: questions[0]?.topic ?? theoryChapters.find((chapter) => chapter.id === selectedChapter)?.title ?? selectedChapter, total: questions.length, correct: questions.filter((question) => normalizeAnswer(answers[question.id] ?? "") === normalizeAnswer(question.answer)).length }]
    : Object.entries(topicQuotas).map(([topicId, total]) => {
      const subset = questions.filter((question) => question.topicId === topicId);
      const correct = subset.filter((question) => normalizeAnswer(answers[question.id] ?? "") === normalizeAnswer(question.answer)).length;
      return { topicId, topic: subset[0]?.topic ?? topicId, total, correct };
    });

  useEffect(() => {
    if (!started || submitted || secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [started, submitted, secondsLeft]);
  useEffect(() => {
    if (started && secondsLeft === 0 && !submitted) setSubmitted(true);
  }, [started, secondsLeft, submitted]);
  useEffect(() => {
    if (!submitted || questions.length === 0) return;
    const result = { score, total: questions.length, date: new Date().toISOString() };
    setLastResult(result);
    localStorage.setItem("studydesk-dsa-exam-result", JSON.stringify(result));
  }, [submitted, score, questions]);

  function begin() {
    setMode("hard");
    setQuestions(drawExam());
    setAnswers({});
    setCurrent(0);
    setSecondsLeft(25 * 60);
    setSubmitted(false);
    setStarted(true);
  }
  function beginTheory(chapterId: string) {
    const chapterQuestions = shuffled(dsaTheoryBank.filter((item) => item.topicId === chapterId));
    setMode("theory");
    setQuestions(chapterQuestions);
    setAnswers({});
    setCurrent(0);
    setSecondsLeft(35 * 60);
    setSubmitted(false);
    setStarted(true);
  }
  function formatTime(value: number) {
    return Math.floor(value / 60).toString().padStart(2, "0") + ":" + (value % 60).toString().padStart(2, "0");
  }
  const question = questions[current];
  if (!started) return <div className="simple-section dsa-tool-page">
    <div className="dsa-tool-hero"><div><p className="simple-kicker">CS F211 · EXAM PREPARATION</p><h2>DSA exam simulator</h2><p>Choose between a difficult mixed exam and focused chapter-wise theory and formula revision.</p></div><div className="dsa-tool-score"><strong>2</strong><small>REVISION MODES</small><span>Practice by exam or chapter</span></div></div>
    <div className="dsa-exam-mode-grid">
      <button className={"dsa-exam-mode-card " + (mode === "hard" ? "active" : "")} onClick={() => setMode("hard")}><span className="simple-kicker">MODE 01 · HARD MODE</span><strong>Mixed challenge exam</strong><p>{dsaExamBank.length.toLocaleString()} question bank · 20 random questions · MCQs + fill in the blanks · 25 minutes</p><small>Edge cases, algorithm selection, complexity and tricky implementation details.</small></button>
      <button className={"dsa-exam-mode-card " + (mode === "theory" ? "active" : "")} onClick={() => setMode("theory")}><span className="simple-kicker">MODE 02 · REVISION MODE</span><strong>Theory & formula revision</strong><p>{dsaTheoryBank.length} MCQs · 40 questions per chapter · 35 minutes per chapter</p><small>Definitions, properties, formulas, recurrences, complexity and conceptual distinctions.</small></button>
    </div>
    {mode === "hard" ? <section className="dsa-tool-panel dsa-exam-start"><p className="simple-kicker">RANDOMISED REVISION PAPER</p><h3>Hard-mode concept check</h3>
      <div className="dsa-exam-facts"><span>{dsaExamBank.length.toLocaleString()} question bank</span><span>20 questions</span><span>MCQs + fill in the blanks</span><span>25 minutes</span></div>
      <p>Questions are sampled randomly with fixed topic representation based on CS F211 revision weightage. Every question targets edge cases, algorithm choice, correctness assumptions, complexity analysis or subtle implementation details.</p>
      <div className="dsa-exam-weightage"><strong>Topic weightage per paper</strong><div>{Object.entries(topicQuotas).map(([id, count]) => <span key={id}>{id}: {count}/20</span>)}</div></div>
      <button className="primary-action" onClick={begin}>Generate random exam</button>
      {lastResult && <div className="dsa-last-result"><strong>Previous attempt: {lastResult.score}/{lastResult.total}</strong><span>{new Date(lastResult.date).toLocaleString()}</span></div>}
    </section> : <section className="dsa-tool-panel dsa-exam-start"><p className="simple-kicker">CHAPTER-WISE THEORY & FORMULA</p><h3>Choose a chapter to revise</h3>
      <p>Each chapter has 40 multiple-choice questions. A chapter attempt includes the full set in a random order, with explanations shown after submission.</p>
      <div className="dsa-theory-chapter-grid">{theoryChapters.map((chapter, index) => <article key={chapter.id} className={selectedChapter === chapter.id ? "selected" : ""}><div><span>CHAPTER {index + 1}</span><strong>40 MCQs</strong></div><h4>{chapter.title}</h4><p>{chapter.description}</p><button className={selectedChapter === chapter.id ? "primary-action" : "secondary-action"} onClick={() => setSelectedChapter(chapter.id)}>Select chapter</button></article>)}</div>
      <div className="dsa-theory-launch"><span>{theoryChapters.find((chapter) => chapter.id === selectedChapter)?.title} · 40 MCQs · 35 minutes</span><button className="primary-action" onClick={() => beginTheory(selectedChapter)}>Start chapter revision</button></div>
    </section>}
  </div>;

  return <div className="simple-section dsa-tool-page">
    <div className="dsa-exam-topline"><div><p className="simple-kicker">CS F211 · {mode === "theory" ? "CHAPTER REVISION" : "RANDOMISED HARD PAPER"}</p><h2>{submitted ? "Revision analysis" : mode === "theory" ? "Theory & formula revision" : "DSA exam simulator"}</h2></div><div className={"dsa-exam-clock " + (secondsLeft < 180 ? "warning" : "")}><small>{mode === "theory" ? "CHAPTER TIMER" : "TIME LEFT"}</small><strong>{formatTime(secondsLeft)}</strong></div></div>
    {!submitted && question ? <section className="dsa-tool-panel">
      <div className="dsa-exam-progress"><span>Question {current + 1} of {questions.length}</span><span>{attempted} answered</span></div>
      <div className="dsa-exam-progress-track"><i style={{ width: ((current + 1) / questions.length * 100) + "%" }} /></div>
      <div className="dsa-exam-question-meta"><span>{question.topic}</span><span>{question.format === "mcq" ? "MCQ" : "FILL IN THE BLANK"}</span><span>{mode === "theory" ? "THEORY" : "HARD"}</span></div>
      <h3 className="dsa-exam-prompt">{question.prompt}</h3>
      {question.format === "mcq" ? <div className="dsa-exam-options">{(question.choices ?? []).map((choice, index) => <button key={choice} className={answers[question.id] === choice ? "selected" : ""} onClick={() => setAnswers((old) => ({ ...old, [question.id]: choice }))}><span>{String.fromCharCode(65 + index)}</span>{choice}</button>)}</div> :
        <label className="dsa-exam-fill-answer">Your answer<input value={answers[question.id] ?? ""} onChange={(event) => setAnswers((old) => ({ ...old, [question.id]: event.target.value }))} placeholder="Enter the exact result or concept" autoComplete="off" /></label>}
      <div className="dsa-exam-controls"><button className="secondary-action" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}>Previous</button><div><button className="secondary-action" onClick={() => setCurrent((value) => Math.min(questions.length - 1, value + 1))} disabled={current === questions.length - 1}>Next</button><button className="primary-action" onClick={() => setSubmitted(true)}>Submit exam</button></div></div>
    </section> : <section className="dsa-tool-panel">
      <div className="dsa-exam-result-score"><strong>{score}/{questions.length}</strong><span>{Math.round(score / Math.max(1, questions.length) * 100)}% · {score / Math.max(1, questions.length) >= 0.85 ? "Strong conceptual command" : score / Math.max(1, questions.length) >= 0.65 ? "Good, but inspect weak areas" : "Targeted revision required"}</span></div>
      <div className="dsa-exam-topic-analysis"><h3>Topic-wise performance</h3>{topicResults.map((row) => <article key={row.topicId}><div><strong>{row.topic}</strong><span>{row.correct}/{row.total}</span></div><div className="dsa-mastery-bar"><i style={{ width: (row.correct / row.total * 100) + "%" }} /></div></article>)}</div>
      <h3>Answer review</h3>
      {questions.map((item, index) => {
        const correct = normalizeAnswer(answers[item.id] ?? "") === normalizeAnswer(item.answer);
        return <article className="dsa-exam-review" key={item.id}><div><strong>Q{index + 1}. {item.prompt}</strong><span className={correct ? "review-correct" : "review-wrong"}>{correct ? "Correct" : "Review"}</span></div><p>Your answer: {answers[item.id] || "Not answered"}</p><p>Expected answer: <strong>{item.answer}</strong></p><small>{item.explanation}</small><QuestionSolution question={item.prompt} expectedAnswer={item.answer} explanation={item.explanation} studentAnswer={answers[item.id] || "Not answered"} subject="Data Structures & Algorithms" model={model} compact /></article>;
      })}
      <button className="primary-action" onClick={() => setStarted(false)}>Back to exam overview</button>{mode === "theory" ? <button className="secondary-action" onClick={() => beginTheory(selectedChapter)}>Retry this chapter</button> : <button className="secondary-action" onClick={begin}>Generate another random paper</button>}
    </section>}
  </div>;
}

type VisualStep = { values: number[]; active: number[]; message: string };
const sampleValues=[8,3,6,1,9,4,2];
const algorithmMeta:Record<string,{label:string;group:string;best:string;average:string;worst:string;space:string;idea:string}> = {
 bubble:{label:"Bubble sort",group:"Sorting",best:"O(n)",average:"O(n²)",worst:"O(n²)",space:"O(1)",idea:"Compare adjacent values; swap inversions. Each pass moves the largest remaining value to the end."},
 selection:{label:"Selection sort",group:"Sorting",best:"O(n²)",average:"O(n²)",worst:"O(n²)",space:"O(1)",idea:"Find the minimum in the unsorted suffix and place it at the next final position."},
 insertion:{label:"Insertion sort",group:"Sorting",best:"O(n)",average:"O(n²)",worst:"O(n²)",space:"O(1)",idea:"Grow a sorted prefix by shifting larger elements and inserting the next key."},
 merge:{label:"Merge sort",group:"Sorting",best:"O(n log n)",average:"O(n log n)",worst:"O(n log n)",space:"O(n)",idea:"Divide into halves, recursively sort, then merge sorted runs."},
 quick:{label:"Quick sort",group:"Sorting",best:"O(n log n)",average:"O(n log n)",worst:"O(n²)",space:"O(log n) expected",idea:"Partition around a pivot, then recursively sort the two partitions."},
 heap:{label:"Heap sort",group:"Sorting",best:"O(n log n)",average:"O(n log n)",worst:"O(n log n)",space:"O(1)",idea:"Build a max heap; repeatedly move the root to the sorted suffix and restore heap order."},
 counting:{label:"Counting sort",group:"Sorting",best:"O(n+k)",average:"O(n+k)",worst:"O(n+k)",space:"O(k)",idea:"Count occurrences in a bounded integer range and reconstruct the sorted output."},
 shell:{label:"Shell sort",group:"Sorting",best:"Gap-dependent",average:"Gap-dependent",worst:"O(n²) common gaps",space:"O(1)",idea:"Run insertion-sort passes over decreasing gaps, finishing with gap one."},
 linear:{label:"Linear search",group:"Searching",best:"O(1)",average:"O(n)",worst:"O(n)",space:"O(1)",idea:"Inspect elements sequentially until the target is found or the array ends."},
 binary:{label:"Binary search",group:"Searching",best:"O(1)",average:"O(log n)",worst:"O(log n)",space:"O(1)",idea:"On sorted input, compare the middle value and discard half the remaining interval."},
 jump:{label:"Jump search",group:"Searching",best:"O(1)",average:"O(√n)",worst:"O(√n)",space:"O(1)",idea:"Jump by blocks of about √n, then scan the candidate block linearly."},
 quickselect:{label:"Quickselect (k-th smallest)",group:"Order statistics",best:"O(n)",average:"O(n)",worst:"O(n²)",space:"O(1) iterative",idea:"Partition around a pivot and continue only in the side containing the desired rank."},
 stack:{label:"Stack push / pop",group:"Linear structures",best:"O(1)",average:"O(1)",worst:"O(1)",space:"O(n)",idea:"LIFO: push and pop operate at the top of the stack."},
 queue:{label:"Queue enqueue / dequeue",group:"Linear structures",best:"O(1)",average:"O(1)",worst:"O(1)",space:"O(n)",idea:"FIFO: enqueue at the rear and dequeue from the front."},
 linked:{label:"Linked-list insertion / deletion",group:"Linear structures",best:"O(1) at head",average:"O(n)",worst:"O(n)",space:"O(n)",idea:"Nodes point to successors; changing links inserts or removes nodes."},
 bst:{label:"BST insertion and search",group:"Trees and heaps",best:"O(log n)",average:"O(log n)",worst:"O(n)",space:"O(h)",idea:"Smaller keys descend left and larger keys descend right; height determines operation cost."},
 traversals:{label:"Tree traversals",group:"Trees and heaps",best:"O(n)",average:"O(n)",worst:"O(n)",space:"O(h)",idea:"Preorder: root-left-right; inorder: left-root-right; postorder: left-right-root."},
 heapops:{label:"Min-heap insert / extract-min",group:"Trees and heaps",best:"O(1) peek",average:"O(log n)",worst:"O(log n)",space:"O(n)",idea:"Insert bubbles up; extract-min replaces the root with the last item and sifts down."},
 hashing:{label:"Hashing: linear probing",group:"Hashing",best:"O(1) expected",average:"O(1) expected",worst:"O(n)",space:"O(m)",idea:"Hash to a slot; on collision, probe successive slots until an empty slot is found."},
 activity:{label:"Activity selection",group:"Greedy",best:"O(n log n)",average:"O(n log n)",worst:"O(n log n)",space:"O(n)",idea:"Sort by finish time and greedily select the next compatible activity."},
 fractional:{label:"Fractional knapsack",group:"Greedy",best:"O(n log n)",average:"O(n log n)",worst:"O(n log n)",space:"O(n)",idea:"Sort by value/weight and take as much as possible from the best ratio first."},
 fibonacci:{label:"Fibonacci tabulation",group:"Dynamic programming",best:"O(n)",average:"O(n)",worst:"O(n)",space:"O(n)",idea:"Store F(i)=F(i−1)+F(i−2), starting with F(0)=0 and F(1)=1."},
 knapsack:{label:"0/1 knapsack DP",group:"Dynamic programming",best:"O(nW)",average:"O(nW)",worst:"O(nW)",space:"O(nW)",idea:"For each item and capacity, choose between skipping it and taking it once."},
 lcs:{label:"Longest common subsequence",group:"Dynamic programming",best:"O(mn)",average:"O(mn)",worst:"O(mn)",space:"O(mn)",idea:"Matching characters extend the diagonal; otherwise take max(top,left)."},
 bfs:{label:"Breadth-first search",group:"Graph algorithms",best:"O(V+E)",average:"O(V+E)",worst:"O(V+E)",space:"O(V)",idea:"A FIFO queue explores vertices in increasing distance from the source."},
 dfs:{label:"Depth-first search",group:"Graph algorithms",best:"O(V+E)",average:"O(V+E)",worst:"O(V+E)",space:"O(V)",idea:"Explore deeply before backtracking, using recursion or an explicit stack."},
 topo:{label:"Topological sort (Kahn)",group:"Graph algorithms",best:"O(V+E)",average:"O(V+E)",worst:"O(V+E)",space:"O(V)",idea:"Repeatedly remove zero-indegree vertices; fewer than V outputs means a cycle."},
 dijkstra:{label:"Dijkstra shortest paths",group:"Graph algorithms",best:"O((V+E) log V)",average:"O((V+E) log V)",worst:"O((V+E) log V)",space:"O(V)",idea:"Settle the closest unvisited vertex and relax outgoing edges; weights must be non-negative."},
 bellman:{label:"Bellman–Ford",group:"Graph algorithms",best:"O(VE)",average:"O(VE)",worst:"O(VE)",space:"O(V)",idea:"Relax all edges V−1 times; another possible relaxation signals a reachable negative cycle."},
 floyd:{label:"Floyd–Warshall",group:"Graph algorithms",best:"O(V³)",average:"O(V³)",worst:"O(V³)",space:"O(V²)",idea:"Try each vertex as an intermediate: dist[i][j]=min(dist[i][j],dist[i][k]+dist[k][j])."},
 kruskal:{label:"Kruskal minimum spanning tree",group:"Graph algorithms",best:"O(E log E)",average:"O(E log E)",worst:"O(E log E)",space:"O(V)",idea:"Sort edges; add an edge only when it joins two different components (Union-Find)."},
 prim:{label:"Prim minimum spanning tree",group:"Graph algorithms",best:"O(E log V)",average:"O(E log V)",worst:"O(E log V)",space:"O(V)",idea:"Grow one tree by repeatedly choosing its lightest edge to an outside vertex."}
};
const demoEdges:Array<[number,number,number]>=[[0,1,4],[0,2,2],[1,2,1],[1,3,5],[2,3,8],[2,4,10],[3,4,2],[3,5,6],[4,5,3]];
const demoNames=["A","B","C","D","E","F"];
function makeTrace(kind:string,input:number[],target:number):VisualStep[]{
 const a=[...input],s:VisualStep[]=[];const add=(message:string,active:number[]=[],values:number[]=a)=>s.push({values:[...values],active,message});
 add("Initial state. Move through the comparisons, decisions and updates.");
 if(kind==="bubble"){for(let end=a.length-1;end>0;end--)for(let i=0;i<end;i++){add("Compare "+a[i]+" and "+a[i+1]+".",[i,i+1]);if(a[i]>a[i+1]){[a[i],a[i+1]]=[a[i+1],a[i]];add("Swap the adjacent inverted elements.",[i,i+1]);}}}
 else if(kind==="selection"){for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){add("Compare current minimum "+a[m]+" with "+a[j]+".",[m,j]);if(a[j]<a[m])m=j;}[a[i],a[m]]=[a[m],a[i]];add("Place "+a[i]+" in final position "+i+".",[i,m]);}}
 else if(kind==="insertion"){for(let i=1;i<a.length;i++){const key=a[i];let j=i-1;add("Select key "+key+"; prefix before it is sorted.",[i]);while(j>=0&&a[j]>key){a[j+1]=a[j];add("Shift "+a[j]+" one position right.",[j,j+1]);j--;}a[j+1]=key;add("Insert "+key+" at index "+(j+1)+".",[j+1]);}}
 else if(kind==="merge"){const sort=(lo:number,hi:number):void=>{if(lo>=hi)return;const m=Math.floor((lo+hi)/2);add("Divide range ["+lo+","+hi+"] at "+m+".",[lo,m,hi]);sort(lo,m);sort(m+1,hi);const l=a.slice(lo,m+1),r=a.slice(m+1,hi+1);let x=0,y=0,k=lo;while(x<l.length&&y<r.length){a[k]=l[x]<=r[y]?l[x++]:r[y++];add("Merge writes "+a[k]+" at index "+k+".",[k]);k++;}while(x<l.length){a[k]=l[x++];add("Copy remaining left value.",[k]);k++;}while(y<r.length){a[k]=r[y++];add("Copy remaining right value.",[k]);k++;}};sort(0,a.length-1);}
 else if(kind==="quick"||kind==="quickselect"){const part=(lo:number,hi:number):number=>{const p=a[hi];add("Choose pivot "+p+".",[hi]);let i=lo;for(let j=lo;j<hi;j++){add("Compare "+a[j]+" with pivot "+p+".",[j,hi]);if(a[j]<p){[a[i],a[j]]=[a[j],a[i]];add("Move smaller value to left partition.",[i,j]);i++;}}[a[i],a[hi]]=[a[hi],a[i]];add("Pivot fixed at index "+i+".",[i]);return i;};if(kind==="quick"){const sort=(l:number,h:number):void=>{if(l<h){const p=part(l,h);sort(l,p-1);sort(p+1,h);}};sort(0,a.length-1);}else{const k=Math.max(1,Math.min(a.length,Math.floor(target)||1))-1;let l=0,h=a.length-1;while(l<=h){const p=part(l,h);if(p===k){add(a[p]+" is the "+(k+1)+"-th smallest value.",[p]);break;}if(p<k)l=p+1;else h=p-1;}}}
 else if(kind==="heap"){const sift=(n:number,i:number):void=>{let m=i;const l=2*i+1,r=2*i+2;if(l<n&&a[l]>a[m])m=l;if(r<n&&a[r]>a[m])m=r;if(m!==i){[a[i],a[m]]=[a[m],a[i]];add("Restore max-heap order.",[i,m]);sift(n,m);}};for(let i=Math.floor(a.length/2)-1;i>=0;i--)sift(a.length,i);add("Max heap built.");for(let end=a.length-1;end>0;end--){[a[0],a[end]]=[a[end],a[0]];add("Move maximum to sorted suffix.",[0,end]);sift(end,0);}}
 else if(kind==="counting"){if(a.some(x=>!Number.isInteger(x))||Math.max(...a)-Math.min(...a)>40)add("Counting sort requires integers with a small value range.");else{const min=Math.min(...a),c=Array(Math.max(...a)-min+1).fill(0);a.forEach(x=>{c[x-min]++;add("Count "+x+"; frequency becomes "+c[x-min]+".");});let p=0;c.forEach((n,i)=>{for(let j=0;j<n;j++){a[p]=i+min;add("Write "+a[p]+" from its bucket.",[p]);p++;}});}}
 else if(kind==="shell"){for(let gap=Math.floor(a.length/2);gap>0;gap=Math.floor(gap/2)){add("Start insertion pass with gap "+gap+".");for(let i=gap;i<a.length;i++){const v=a[i];let j=i;while(j>=gap&&a[j-gap]>v){a[j]=a[j-gap];add("Shift value across gap.",[j-gap,j]);j-=gap;}a[j]=v;add("Insert "+v+" at "+j+".",[j]);}}}
 else if(["linear","binary","jump"].includes(kind)){if(kind!=="linear"){a.sort((x,y)=>x-y);add("Sort input because this search requires ordered data.");}let found=false;if(kind==="linear"){for(let i=0;i<a.length;i++){add("Check index "+i+": "+a[i]+".",[i]);if(a[i]===target){found=true;break;}}}if(kind==="binary"){let l=0,h=a.length-1;while(l<=h){const m=Math.floor((l+h)/2);add("low="+l+", mid="+m+", high="+h+". Compare "+a[m]+" with "+target+".",[l,m,h]);if(a[m]===target){found=true;break;}if(a[m]<target)l=m+1;else h=m-1;}}if(kind==="jump"){const z=Math.max(1,Math.floor(Math.sqrt(a.length)));let l=0,h=z;while(l<a.length&&a[Math.min(h,a.length)-1]<target){add("Probe block ending at "+(Math.min(h,a.length)-1)+".",[Math.min(h,a.length)-1]);l=h;h+=z;}for(let i=l;i<Math.min(h,a.length);i++){add("Scan index "+i+".",[i]);if(a[i]===target){found=true;break;}if(a[i]>target)break;}}add(found?"Target "+target+" found.":"Target "+target+" not found.");}
 else if(["stack","queue","linked"].includes(kind)){const v=a.slice(0,5);add("Initial "+kind+" state.",v.map((_,i)=>i),v);if(kind==="stack"){v.push(target);add("PUSH "+target+" at top.",[v.length-1],v);v.pop();add("POP removes the top element.",[v.length-1],v);}if(kind==="queue"){v.shift();add("DEQUEUE removes the front element.",[0],v);v.push(target);add("ENQUEUE "+target+" at rear.",[v.length-1],v);}if(kind==="linked"){v.splice(2,0,target);add("Insert node "+target+" by updating next links.",[1,2,3],v);v.splice(1,1);add("Delete node at position 1 by bypassing its link.",[1],v);}}
 else if(["bst","traversals"].includes(kind)){const nodes:number[]=[],left:number[]=[],right:number[]=[];const insert=(key:number)=>{if(!nodes.length){nodes.push(key);left.push(-1);right.push(-1);add("Create root "+key+".",[0],nodes);return;}let i=0;while(true){add("Compare "+key+" with "+nodes[i]+".",[i],nodes);const side=key<nodes[i]?left:right;if(side[i]===-1){const n=nodes.length;nodes.push(key);left.push(-1);right.push(-1);side[i]=n;add("Insert "+key+" as child.",[i,n],nodes);break;}i=side[i];}};a.slice(0,9).forEach(insert);if(kind==="bst"){let i=0;while(i!==-1&&nodes.length){add("Search "+target+" at node "+nodes[i]+".",[i],nodes);if(nodes[i]===target)break;i=target<nodes[i]?left[i]:right[i];}add(i===-1?"Key not found.":"Key found.",i===-1?[]:[i],nodes);}else{for(const mode of ["pre","in","post"]){const order:number[]=[];const walk=(i:number)=>{if(i===-1)return;if(mode==="pre")order.push(i);walk(left[i]);if(mode==="in")order.push(i);walk(right[i]);if(mode==="post")order.push(i);};walk(0);add(mode+"order: "+order.map(i=>nodes[i]).join(" → "),order,nodes);}}}
 else if(kind==="heapops"){const h=a.slice(0,8);const down=(i:number)=>{while(true){let m=i;const l=2*i+1,r=2*i+2;if(l<h.length&&h[l]<h[m])m=l;if(r<h.length&&h[r]<h[m])m=r;if(m===i)break;[h[i],h[m]]=[h[m],h[i]];add("Sift smaller child up in min heap.",[i,m],h);i=m;}};for(let i=Math.floor(h.length/2)-1;i>=0;i--)down(i);add("Build min heap.",[],h);h.push(target);add("Insert "+target+" at next leaf.",[h.length-1],h);let i=h.length-1;while(i>0&&h[Math.floor((i-1)/2)]>h[i]){const p=Math.floor((i-1)/2);[h[p],h[i]]=[h[i],h[p]];add("Bubble inserted key up.",[p,i],h);i=p;}const min=h[0];h[0]=h[h.length-1];h.pop();add("Extract minimum "+min+".",[0],h);if(h.length)down(0);}
 else if(kind==="hashing"){const t:Array<number|null>=Array(11).fill(null);[...a.slice(0,6),target].forEach(k=>{let p=((k%11)+11)%11;while(t[p]!==null){add("Collision at slot "+p+"; probe next slot.",[p],t.map(x=>x??-1));p=(p+1)%11;}t[p]=k;add("Insert key "+k+" at slot "+p+".",[p],t.map(x=>x??-1));});}
 else if(kind==="activity"){const acts=[[1,4],[3,5],[0,6],[5,7],[3,9],[5,9],[6,10],[8,11],[8,12],[2,14]].sort((x,y)=>x[1]-y[1]);let end=-1;const chosen:number[]=[];acts.forEach((v,i)=>{const ok=v[0]>=end;add("Activity ["+v[0]+","+v[1]+"]: "+(ok?"select":"skip")+".",[i],acts.map(x=>x[1]));if(ok){chosen.push(i+1);end=v[1];}});add("Selected activity indices: "+chosen.join(", ")+".",chosen.map(x=>x-1),acts.map(x=>x[1]));}
 else if(kind==="fractional"){const items=[{w:10,v:60},{w:20,v:100},{w:30,v:120}].sort((x,y)=>y.v/y.w-x.v/x.w);let cap=50,val=0;items.forEach((x,i)=>{const f=Math.min(1,cap/x.w);cap-=f*x.w;val+=f*x.v;add("Take "+Math.round(f*100)+"% of item "+(i+1)+".",[i],items.map(y=>y.v/y.w));});add("Maximum value for capacity 50 = "+val+".");}
 else if(kind==="fibonacci"){const n=Math.max(2,Math.min(12,Math.floor(target)||8)),d=[0,1];add("Base cases F(0)=0 and F(1)=1.",[0,1],d);for(let i=2;i<=n;i++){d[i]=d[i-1]+d[i-2];add("F("+i+") = "+d[i-1]+" + "+d[i-2]+" = "+d[i]+".",[i-2,i-1,i],d);}add("Answer F("+n+") = "+d[n]+".",[n],d);}
 else if(kind==="knapsack"){const w=[1,3,4],v=[15,20,30],dp=Array.from({length:4},()=>Array(6).fill(0));for(let i=1;i<=3;i++)for(let c=0;c<=5;c++){dp[i][c]=dp[i-1][c];if(w[i-1]<=c)dp[i][c]=Math.max(dp[i][c],v[i-1]+dp[i-1][c-w[i-1]]);add("Item "+i+", capacity "+c+": best value "+dp[i][c]+".",[c],dp[i]);}add("Optimal value at capacity 5 = "+dp[3][5]+".",[],dp[3]);}
 else if(kind==="lcs"){const x="ABCBDAB",y="BDCABA",dp=Array.from({length:8},()=>Array(7).fill(0));for(let i=1;i<=7;i++)for(let j=1;j<=6;j++){dp[i][j]=x[i-1]===y[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);add("Compare "+x[i-1]+" with "+y[j-1]+": cell = "+dp[i][j]+".",[j],dp[i]);}add("LCS length = "+dp[7][6]+".",[],dp[7]);}
 else if(["bfs","dfs","topo","dijkstra","bellman","floyd","kruskal","prim"].includes(kind)){const adj=demoNames.map(()=>[] as Array<[number,number]>);demoEdges.forEach(([u,v,w])=>{adj[u].push([v,w]);if(kind!=="topo")adj[v].push([u,w]);});if(kind==="bfs"||kind==="dfs"){const seen=new Set<number>(),order:number[]=[];if(kind==="bfs"){const q=[0];seen.add(0);while(q.length){const u=q.shift()!;order.push(u);add("Visit "+demoNames[u]+"; inspect neighbours.",[u],order);adj[u].forEach(([v])=>{if(!seen.has(v)){seen.add(v);q.push(v);add("Enqueue "+demoNames[v]+". Queue: "+q.map(z=>demoNames[z]).join(", ")+".",[u,v],order.concat(q));}});}}else{const visit=(u:number)=>{seen.add(u);order.push(u);add("Visit "+demoNames[u]+"; explore deeply.",[u],order);adj[u].forEach(([v])=>{if(!seen.has(v))visit(v);});};visit(0);}add("Visit order: "+order.map(x=>demoNames[x]).join(" → "),order,order);}
 if(kind==="topo"){const es:[[number,number]]|Array<[number,number]>=[[0,2],[1,2],[1,3],[2,4],[3,4],[4,5]],deg=Array(6).fill(0);es.forEach(([,v])=>deg[v]++);const q=deg.map((x,i)=>x===0?i:-1).filter(x=>x>=0),order:number[]=[];while(q.length){const u=q.shift()!;order.push(u);add("Remove zero-indegree "+demoNames[u]+".",[u],order);es.filter(e=>e[0]===u).forEach(([,v])=>{deg[v]--;if(deg[v]===0)q.push(v);add("Indegree of "+demoNames[v]+" becomes "+deg[v]+".",[v],order);});}add("Topological order: "+order.map(x=>demoNames[x]).join(" → "),order,order);}
 if(kind==="dijkstra"||kind==="bellman"){const d=Array(6).fill(Infinity);d[0]=0;if(kind==="dijkstra"){const done=new Set<number>();while(done.size<6){let u=-1;for(let j=0;j<6;j++)if(!done.has(j)&&(u<0||d[j]<d[u]))u=j;if(u<0||!Number.isFinite(d[u]))break;done.add(u);add("Settle "+demoNames[u]+" at distance "+d[u]+".",[u],d.map(x=>Number.isFinite(x)?x:99));adj[u].forEach(([v,w])=>{if(!done.has(v)&&d[u]+w<d[v]){d[v]=d[u]+w;add("Relax edge to "+demoNames[v]+": distance becomes "+d[v]+".",[u,v],d.map(x=>Number.isFinite(x)?x:99));}});}}else{for(let p=1;p<6;p++){let changed=false;demoEdges.forEach(([u,v,w])=>{if(d[u]+w<d[v]){d[v]=d[u]+w;changed=true;add("Pass "+p+": relax "+demoNames[u]+"→"+demoNames[v]+".",[u,v],d.map(x=>Number.isFinite(x)?x:99));}if(d[v]+w<d[u]){d[u]=d[v]+w;changed=true;add("Pass "+p+": relax "+demoNames[v]+"→"+demoNames[u]+".",[v,u],d.map(x=>Number.isFinite(x)?x:99));}});if(!changed)break;}}add("Distances from A: "+d.map((x,i)=>demoNames[i]+":"+(Number.isFinite(x)?x:"∞")).join("  "),[],d.map(x=>Number.isFinite(x)?x:99));}
 if(kind==="floyd"){const d=Array.from({length:6},(_,i)=>Array.from({length:6},(_,j)=>i===j?0:Infinity));demoEdges.forEach(([u,v,w])=>{d[u][v]=w;d[v][u]=w;});for(let k=0;k<6;k++)for(let i=0;i<6;i++)for(let j=0;j<6;j++)if(d[i][k]+d[k][j]<d[i][j]){d[i][j]=d[i][k]+d[k][j];add("Via "+demoNames[k]+" improves "+demoNames[i]+"→"+demoNames[j]+" to "+d[i][j]+".",[i,k,j],d[i]);}add("All-pairs shortest paths computed.",[],d[0].map(x=>Number.isFinite(x)?x:99));}
 if(kind==="kruskal"||kind==="prim"){const parent=Array.from({length:6},(_,i)=>i),find=(x:number):number=>parent[x]===x?x:(parent[x]=find(parent[x])),chosen:Array<[number,number,number]>=[];if(kind==="kruskal"){demoEdges.slice().sort((x,y)=>x[2]-y[2]).forEach(([u,v,w])=>{const a=find(u),b=find(v);if(a!==b){parent[a]=b;chosen.push([u,v,w]);add("Accept edge "+demoNames[u]+"–"+demoNames[v]+" (weight "+w+").",[u,v],chosen.map(e=>e[2]));}else add("Reject edge: it would create a cycle.",[u,v],chosen.map(e=>e[2]));});}else{const used=new Set([0]);while(used.size<6){let best:[number,number,number]|null=null;demoEdges.forEach(e=>{if(used.has(e[0])!==used.has(e[1])&&(!best||e[2]<best[2]))best=e;});if(!best)break;chosen.push(best);used.add(best[0]);used.add(best[1]);add("Add lightest crossing edge "+demoNames[best[0]]+"–"+demoNames[best[1]]+".",[best[0],best[1]],chosen.map(e=>e[2]));}}add("MST total weight = "+chosen.reduce((z,e)=>z+e[2],0)+".",chosen.flatMap(e=>[e[0],e[1]]),chosen.map(e=>e[2]));}}
 add("Algorithm complete. Review the trace and connect each operation to the pseudocode.");return s;
}
export function DsaAlgorithmVisualizer(){
 const [algorithm,setAlgorithm]=useState("bubble"),[inputText,setInputText]=useState(sampleValues.join(", ")),[targetText,setTargetText]=useState("6"),[stepIndex,setStepIndex]=useState(0);
 const parsed=inputText.split(",").map(x=>Number(x.trim())),valid=parsed.length>=2&&parsed.length<=12&&parsed.every(Number.isFinite),meta=algorithmMeta[algorithm];
 const graphMode=["bfs","dfs","topo","dijkstra","bellman","floyd","kruskal","prim"].includes(algorithm);

 const targetMode=["linear","binary","jump","quickselect","heapops","fibonacci","knapsack","stack","queue","linked","bst"].includes(algorithm);
 const trace=useMemo(()=>makeTrace(algorithm,valid?parsed:sampleValues,Number.isFinite(Number(targetText))?Number(targetText):6),[algorithm,inputText,targetText,valid,parsed]);
 const index=Math.min(stepIndex,trace.length-1),step=trace[index],groups=Array.from(new Set(Object.values(algorithmMeta).map(x=>x.group)));
 const treeMode=["bst","traversals","heapops"].includes(algorithm);
 const treeNodes=useMemo(()=>{
  const values=step?.values??(valid?parsed:sampleValues);
  const nodes=values.map((value,index)=>({value,index,left:-1,right:-1,parent:-1,depth:0,x:0,y:0}));
  if(algorithm==="heapops"){
   nodes.forEach((node,index)=>{const left=index*2+1,right=index*2+2;if(left<nodes.length){node.left=left;nodes[left].parent=index;}if(right<nodes.length){node.right=right;nodes[right].parent=index;}node.depth=Math.floor(Math.log2(index+1));});
   const place=(index:number)=>{const node=nodes[index];const depth=node.depth;const slot=index-(2**depth-1);node.x=340+((slot+0.5)/2**depth-0.5)*600;node.y=48+depth*88;if(node.left>=0)place(node.left);if(node.right>=0)place(node.right);};if(nodes.length)place(0);
  }else{
   for(let i=1;i<nodes.length;i++){let p=0;while(true){const side=nodes[i].value<nodes[p].value?"left":"right";const next=nodes[p][side];if(next<0){nodes[p][side]=i;nodes[i].parent=p;nodes[i].depth=nodes[p].depth+1;break;}p=next;}}
   let order=0;const place=(index:number)=>{if(index<0)return;place(nodes[index].left);nodes[index].x=38+(order++/(Math.max(1,nodes.length-1)))*604;nodes[index].y=48+nodes[index].depth*88;place(nodes[index].right);};if(nodes.length)place(0);
  }
  return nodes;
 },[step?.values,algorithm,inputText,valid]);
 const treeActive=step?.active??[];
 return <div className="simple-section dsa-tool-page">
  <div className="dsa-tool-hero"><div><p className="simple-kicker">CS F211 · COMPLETE ALGORITHM LAB</p><h2>Interactive algorithm visualizer</h2><p>Step through sorting, searching, order statistics, linear structures, trees, hashing, greedy algorithms, dynamic programming and graph algorithms.</p></div><div className="dsa-tool-score"><strong>{index+1}<span> / {trace.length}</span></strong><small>CURRENT STEP</small><span>{meta.group}</span></div></div>
  <section className="dsa-tool-panel dsa-visualizer-panel">
   <div className="dsa-visualizer-controls"><label>Algorithm<select value={algorithm} onChange={e=>{setAlgorithm(e.target.value);setStepIndex(0);}}>{groups.map(g=><optgroup key={g} label={g}>{Object.entries(algorithmMeta).filter(([,m])=>m.group===g).map(([k,m])=><option key={k} value={k}>{m.label}</option>)}</optgroup>)}</select></label>
    {!graphMode&&<label className="visualizer-array-input">Input values (comma-separated)<input value={inputText} onChange={e=>{setInputText(e.target.value);setStepIndex(0);}} /></label>}
    {targetMode&&<label>{algorithm==="quickselect"?"k (1-based)":algorithm==="fibonacci"?"n":"Target / value"}<input type="number" value={targetText} onChange={e=>{setTargetText(e.target.value);setStepIndex(0);}} /></label>}
    <button className="secondary-action" onClick={()=>{setInputText(sampleValues.join(", "));setTargetText("6");setStepIndex(0);}}>Reset example</button>
   </div>
   {!valid&&!graphMode&&<p className="dsa-visualizer-warning">Enter 2–12 valid numbers. The sample input is used until the input is valid.</p>}
   <div className="dsa-algorithm-intro"><strong>{meta.label}</strong><p>{meta.idea}</p></div>
   {graphMode?<div className="dsa-graph-workspace">
    <div className="dsa-graph-canvas">
     <svg viewBox="0 0 680 360" role="img" aria-label="Six vertex weighted graph with highlighted algorithm state">
      <defs><marker id="dsa-graph-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="currentColor"/></marker></defs>
      {demoEdges.map(([u,v,w],i)=>{const pts=[[95,95],[300,65],[205,190],[440,125],[385,285],[585,230]];const [x1,y1]=pts[u],[x2,y2]=pts[v];const active=step.active.includes(u)&&step.active.includes(v);return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} className={active?"dsa-graph-edge active":"dsa-graph-edge"} markerEnd={algorithm==="topo"?"url(#dsa-graph-arrow)":undefined}/><rect x={(x1+x2)/2-13} y={(y1+y2)/2-12} width="26" height="22" rx="7" className="dsa-graph-weight-bg"/><text x={(x1+x2)/2} y={(y1+y2)/2+4} textAnchor="middle" className="dsa-graph-weight">{w}</text></g>;})}
      {demoNames.map((name,i)=>{const pts=[[95,95],[300,65],[205,190],[440,125],[385,285],[585,230]];const [x,y]=pts[i];const active=step.active.includes(i);const value=step.values.length===6?step.values[i]:undefined;return <g key={name} className={active?"dsa-graph-node active":"dsa-graph-node"}><circle cx={x} cy={y} r="25"/><text x={x} y={y+5} textAnchor="middle" className="dsa-graph-node-label">{name}</text>{(algorithm==="dijkstra"||algorithm==="bellman")&&value!==undefined&&<text x={x} y={y+43} textAnchor="middle" className="dsa-graph-distance">{value===99?"∞":value}</text>}</g>;})}
     </svg>
    </div>
    <div className="dsa-graph-legend"><span><i className="dsa-legend-node"/>{step.active.length?"Active / visited vertex":"Vertices"}</span><span><i className="dsa-legend-edge"/>Weighted edge</span><span>Edge labels = weights</span></div>
    <div className="dsa-graph-adjacency"><strong>Graph used in this demonstration</strong><p>A—B (4), A—C (2), B—C (1), B—D (5), C—D (8), C—E (10), D—E (2), D—F (6), E—F (3)</p><small>Start vertex: A · 6 vertices · 9 edges · weighted graph</small></div>
   </div>:treeMode?<div className="dsa-tree-workspace">
    <div className="dsa-tree-canvas"><svg viewBox={"0 0 680 "+Math.max(260,Math.max(0,...treeNodes.map(node=>node.depth))*88+100)} role="img" aria-label={algorithm==="heapops"?"Binary min heap tree visualisation":"Binary search tree visualisation"}>
     {treeNodes.map((node)=>[node.left,node.right].filter(child=>child>=0).map(child=><line key={node.index+"-"+child} x1={node.x} y1={node.y} x2={treeNodes[child].x} y2={treeNodes[child].y} className="dsa-tree-link"/>))}
     {treeNodes.map((node)=><g key={node.index} className={treeActive.includes(node.index)?"dsa-tree-node active":"dsa-tree-node"}><circle cx={node.x} cy={node.y} r="22"/><text x={node.x} y={node.y+5} textAnchor="middle">{node.value}</text></g>)}
    </svg></div>
    <div className="dsa-graph-legend"><span><i className="dsa-legend-node"/>Tree node</span><span><i className="dsa-legend-node active"/>Current / compared node</span><span>{algorithm==="heapops"?"Parent-child heap order":"Smaller values left · larger values right"}</span></div>
    <div className="dsa-graph-adjacency"><strong>{algorithm==="heapops"?"Binary min-heap representation":"Binary search tree representation"}</strong><p>{algorithm==="heapops"?"Array index i has children 2i+1 and 2i+2.":"The tree is rebuilt from the current insertion trace; each comparison and traversal is highlighted."}</p></div>
   </div>:<div className="dsa-visualizer-stage"><div className="dsa-visualizer-bars">{step.values.map((v,i)=><div className="dsa-visualizer-item" key={i}><div className={"dsa-visualizer-bar "+(step.active.includes(i)?"active":"")} style={{height:(Math.max(1,Math.abs(v)-Math.min(...step.values.map(Math.abs))+2)*10)+"px"}}><strong>{v===99?"∞":v}</strong></div><small>{i}</small></div>)}</div></div>}
   <div className="dsa-visualizer-message"><span>STEP {index+1}</span><p>{step.message}</p></div>
   <div className="dsa-visualizer-navigation"><button className="secondary-action" disabled={index===0} onClick={()=>setStepIndex(x=>Math.max(0,x-1))}>← Previous</button><input aria-label="Step position" type="range" min="0" max={trace.length-1} value={index} onChange={e=>setStepIndex(Number(e.target.value))}/><button className="primary-action" disabled={index===trace.length-1} onClick={()=>setStepIndex(x=>Math.min(trace.length-1,x+1))}>Next step →</button></div>
   <div className="dsa-visualizer-complexity"><span><strong>Best</strong> {meta.best}</span><span><strong>Average</strong> {meta.average}</span><span><strong>Worst</strong> {meta.worst}</span><span><strong>Space</strong> {meta.space}</span></div>
   <div className="dsa-visualizer-footer"><span>{Object.keys(algorithmMeta).length} algorithms · {groups.length} syllabus areas</span><button className="secondary-action" onClick={()=>setStepIndex(0)}>Restart algorithm</button></div>
   <p className="dsa-tool-note">Array algorithms use your input. Graph, greedy and DP demonstrations use fixed teaching examples. Complexity is for standard implementations and may vary with representation or assumptions.</p>
  </section>
 </div>;
}
