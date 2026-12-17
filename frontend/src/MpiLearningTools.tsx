import { useMemo, useState } from "react";
import { markMpiMistakeReviewed, readMpiLearningData, recordMpiAttempt, type MpiMistake } from "./mpiLearningData";

const topicNames = [
  "Introduction to Microprocessors and Microcomputers", "Architecture of 8086",
  "Assembly Language Programming: Part I", "Assembly Language Programming: Part II",
  "Assembly Language Programming: Part III — Examples and Practical Usage", "Memory Interface",
  "I/O Interface", "Interrupts", "Programmable Peripheral Devices: 8255, 8254, 8259, ADCs and DACs",
  "8086-Based System Design", "Advanced Processors: 80286 to 80486", "DMA Controller: Intel 8237"
];

type Exercise = { id: string; topicId: number; title: string; type: "Code writing" | "Dry run" | "Output prediction"; difficulty: "Easy" | "Medium" | "Hard"; prompt: string; starter: string; solution: string; explanation: string };

const exercises: Exercise[] = [
  {id:"asm-01",topicId:3,title:"Add two 8-bit numbers",type:"Code writing",difficulty:"Easy",prompt:"Write an 8086 ALP to add 25H and 17H and store the 8-bit result in AL.",starter:"; Write your solution here\n",solution:"MOV AL, 25H\nADD AL, 17H\n; AL = 3CH",explanation:"Load the first operand into AL, then add the immediate second operand. The result is 3CH."},
  {id:"asm-02",topicId:3,title:"Count set bits",type:"Code writing",difficulty:"Medium",prompt:"Write a loop that counts the number of set bits in BL and stores the count in CL.",starter:"; Use SHR and carry flag\n",solution:"MOV CL, 00H\nMOV CH, 08H\nNEXT: SHR BL, 1\nJNC SKIP\nINC CL\nSKIP: DEC CH\nJNZ NEXT",explanation:"Each SHR shifts one bit into CF. Increment CL when CF is set; repeat eight times."},
  {id:"asm-03",topicId:3,title:"Sum an array",type:"Code writing",difficulty:"Medium",prompt:"Write an 8086 routine to add five unsigned bytes beginning at [SI] and leave the sum in AX.",starter:"; SI points to the first byte\n",solution:"XOR AX, AX\nMOV CX, 05H\nNEXT: ADD AL, [SI]\nADC AH, 00H\nINC SI\nLOOP NEXT",explanation:"AL accumulates the low byte and ADC propagates any carry into AH."},
  {id:"asm-04",topicId:4,title:"Trace a loop",type:"Dry run",difficulty:"Easy",prompt:"Find the final values of AL and CX after this code executes.",starter:"MOV AL, 02H\nMOV CX, 03H\nL1: ADD AL, 03H\nLOOP L1",solution:"AL = 0BH (11 decimal); CX = 0000H",explanation:"AL progresses 02H → 05H → 08H → 0BH. LOOP decrements CX and repeats until it reaches zero."},
  {id:"asm-05",topicId:4,title:"Trace flags after subtraction",type:"Dry run",difficulty:"Medium",prompt:"Determine AL, CF and ZF after the instructions.",starter:"MOV AL, 05H\nSUB AL, 08H",solution:"AL = FDH; CF = 1; ZF = 0",explanation:"8-bit subtraction wraps 05H − 08H to FDH. An unsigned borrow sets CF; the result is nonzero."},
  {id:"asm-06",topicId:4,title:"Stack trace",type:"Dry run",difficulty:"Medium",prompt:"If SP initially equals 1000H, what is SP after the following instructions?",starter:"PUSH AX\nPUSH BX\nPOP CX",solution:"SP = 0FFEH",explanation:"Each 16-bit PUSH decrements SP by 2; POP increments it by 2. Net change is −2."},
  {id:"asm-07",topicId:5,title:"Predict register output",type:"Output prediction",difficulty:"Easy",prompt:"What are the final values of AX and BX?",starter:"MOV AX, 1234H\nMOV BX, 00F0H\nXCHG AX, BX",solution:"AX = 00F0H; BX = 1234H",explanation:"XCHG swaps the contents of its two operands."},
  {id:"asm-08",topicId:5,title:"Predict branch result",type:"Output prediction",difficulty:"Medium",prompt:"Does the jump occur, and what is the final value of BL?",starter:"MOV BL, 07H\nCMP BL, 07H\nJNE NOT_EQUAL\nINC BL\nNOT_EQUAL: NOP",solution:"The jump is not taken; BL = 08H",explanation:"CMP sets ZF because the operands are equal. JNE is taken only when ZF = 0."},
  {id:"asm-09",topicId:5,title:"Predict string operation",type:"Output prediction",difficulty:"Hard",prompt:"Assume DS:SI points to the bytes 11H, 22H, 33H and CX=3. What does this sequence do?",starter:"CLD\nREP MOVSB",solution:"Copies 11H, 22H and 33H from DS:SI to ES:DI; SI and DI each advance by 3, CX becomes 0.",explanation:"CLD clears DF so string indices increment. REP repeats MOVSB until CX reaches zero."},
  {id:"asm-10",topicId:6,title:"Calculate chip count",type:"Dry run",difficulty:"Easy",prompt:"How many 16K × 8 chips are needed to construct 64K × 8 memory?",starter:"Show the depth-expansion calculation.",solution:"64K / 16K = 4 chips",explanation:"The width already matches at 8 bits, so only depth expansion is required."},
  {id:"asm-11",topicId:8,title:"Interrupt vector address",type:"Dry run",difficulty:"Medium",prompt:"Calculate the start address of interrupt type 13H in the 8086 interrupt vector table.",starter:"Vector address = type × 4",solution:"13H × 4 = 4CH; vector starts at 0004CH",explanation:"Each interrupt vector occupies four bytes."},
  {id:"asm-12",topicId:9,title:"8255 control word",type:"Code writing",difficulty:"Hard",prompt:"For 8255 Mode 0, configure Port A as input and Port B as output, with both upper and lower Port C as output. Give the I/O control-word value.",starter:"Show D7…D0 and convert to hexadecimal.",solution:"1001 0000B = 90H",explanation:"D7=1 selects I/O mode; D6-D5=00 Mode 0; D4=1 Port A input; D3=0 PC upper output; D2=0; D1=0 Port B output; D0=0 PC lower output."}
];

function readTimeLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
}

export function MpiLearningTools() {
  const [tab, setTab] = useState<"dashboard" | "review" | "assembly">("dashboard");
  const [refresh, setRefresh] = useState(0);
  const [reviewAnswers, setReviewAnswers] = useState<Record<string, number>>({});
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [activeExercise, setActiveExercise] = useState(exercises[0].id);
  const [exerciseStartedAt, setExerciseStartedAt] = useState(Date.now());
  const [code, setCode] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const [selfRated, setSelfRated] = useState<Record<string, "solved" | "review">>({});
  const data = useMemo(() => readMpiLearningData(), [refresh]);
  const due = data.mistakes.filter(item => item.dueAt <= Date.now());
  const active = exercises.find(item => item.id === activeExercise) || exercises[0];
  const reviewScore = due.filter(item => reviewAnswers[item.id] === item.correctIndex).length;

  function submitReview() {
    due.forEach(item => {
      const selected = reviewAnswers[item.id];
      if (selected === undefined) return;
      recordMpiAttempt({ ...item, selectedIndex: selected, attemptedAt: Date.now(), durationSeconds: 0, source: "spaced-review" }, selected === item.correctIndex, true);
    });
    setReviewSubmitted(true);
    setRefresh(value => value + 1);
  }

  function rateExercise(solved: boolean) {
    if (selfRated[active.id]) return;
    const q = { id: active.id, topicId: active.topicId, topic: topicNames[active.topicId - 1], concept: active.title, prompt: active.prompt, options: [], correctIndex: solved ? 1 : 0, selectedIndex: solved ? 1 : 0, attemptedAt: Date.now(), durationSeconds: Math.max(0, Math.round((Date.now() - exerciseStartedAt) / 1000)), source: "assembly" as const };
    recordMpiAttempt(q, solved);
    setSelfRated(current => ({ ...current, [active.id]: solved ? "solved" : "review" }));
    setRefresh(value => value + 1);
  }

  const topicStats = topicNames.map((topic, index) => {
    const attempts = data.attempts.filter(item => item.topicId === index + 1);
    const correct = attempts.filter(item => item.selectedIndex === item.correctIndex).length;
    const accuracy = attempts.length ? Math.round(correct / attempts.length * 100) : 0;
    const weak = Object.entries(attempts.reduce<Record<string, {total:number;correct:number}>>((acc, item) => {
      acc[item.concept] ||= { total: 0, correct: 0 };
      acc[item.concept].total += 1;
      if (item.selectedIndex === item.correctIndex) acc[item.concept].correct += 1;
      return acc;
    }, {})).filter(([, value]) => value.correct / value.total < 0.6).map(([name]) => name);
    return { topic, attempts, accuracy, seconds: attempts.reduce((sum, item) => sum + item.durationSeconds, 0), weak };
  });
  const totalAttempts = data.attempts.length;
  const totalSeconds = data.attempts.reduce((sum, item) => sum + item.durationSeconds, 0);
  const overallCorrect = data.attempts.filter(item => item.selectedIndex === item.correctIndex).length;
  const overallAccuracy = totalAttempts ? Math.round(overallCorrect / totalAttempts * 100) : 0;

  return <div className="simple-section mpi-learning-page">
    <div className="section-heading"><div><p className="simple-kicker">CS F241 · PERFORMANCE & PRACTICE</p><h2>MPI Learning Centre</h2><p>Track mastery, revisit mistakes and practise 8086 assembly problems.</p></div></div>
    <nav className="mpi-learning-tabs">
      {(["dashboard", "review", "assembly"] as const).map(item => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item === "dashboard" ? "Topic mastery" : item === "review" ? "Spaced repetition" : "Assembly practice"}</button>)}
    </nav>
    {tab === "dashboard" && <>
      <div className="mpi-learning-summary">
        <article><small>OVERALL ACCURACY</small><strong>{overallAccuracy}%</strong></article>
        <article><small>QUESTIONS ATTEMPTED</small><strong>{totalAttempts}</strong></article>
        <article><small>TIME SPENT</small><strong>{readTimeLabel(totalSeconds)}</strong></article>
        <article><small>IN MISTAKE NOTEBOOK</small><strong>{data.mistakes.length}</strong></article>
      </div>
      <section className="mpi-learning-panel"><h3>Topic mastery</h3><p>Mastery is currently represented by recorded answer accuracy. Topics with no attempts remain unranked.</p>
        {topicStats.map(item => <article className="mpi-mastery-row" key={item.topic}>
          <div><strong>{item.topic}</strong><span>{item.attempts.length ? `${item.accuracy}% mastery` : "Not attempted"} · {item.attempts.length} attempts · {readTimeLabel(item.seconds)}</span></div>
          <div className="mpi-mastery-track"><i style={{width: item.accuracy + "%"}} /></div>
          {item.weak.length > 0 && <small>Weak concepts: {item.weak.join(", ")}</small>}
        </article>)}
      </section>
    </>}
    {tab === "review" && <section className="mpi-learning-panel">
      <div className="mpi-learning-panel-heading"><div><h3>Spaced repetition & mistake notebook</h3><p>Incorrect questions return after 1, 3, 7 and 14 days. Correct reviews advance to the next interval.</p></div><strong>{due.length} due</strong></div>
      {data.mistakes.length === 0 ? <p>Your mistake notebook is empty. Incorrect revision and assembly attempts will appear here.</p> : <>
        <div className="mpi-due-list">{data.mistakes.map(item => <article key={item.id}><strong>{item.concept}</strong><p>{item.prompt}</p><small>{item.topic} · {item.dueAt <= Date.now() ? "Due now" : `Due ${new Date(item.dueAt).toLocaleDateString()}`}</small></article>)}</div>
        {due.length > 0 && !reviewSubmitted && <div className="mpi-due-quiz">{due.map(item => <article key={item.id}><strong>{item.prompt}</strong>{item.options.length ? <div className="mpi-revision-options">{item.options.map((option, index) => <label key={index} className={reviewAnswers[item.id] === index ? "selected" : ""}><input type="radio" name={item.id} checked={reviewAnswers[item.id] === index} onChange={() => setReviewAnswers(current => ({...current,[item.id]:index}))}/>{String.fromCharCode(65+index)}. {option}</label>)}</div> : <p>Recall the solution, then mark it reviewed below.</p>}{item.options.length === 0 && <button className="secondary-action" onClick={() => markMpiMistakeReviewed(item.id)}>Remove from notebook</button>}</article>)}<button className="primary-action" onClick={submitReview} disabled={due.some(item => item.options.length && reviewAnswers[item.id] === undefined)}>Submit due review</button></div>}
        {reviewSubmitted && <p className="mpi-learning-feedback">Review recorded: {reviewScore}/{due.length} correct. Your next review dates have been updated.</p>}
      </>}
    </section>}
    {tab === "assembly" && <section className="mpi-learning-panel">
      <div className="mpi-assembly-layout"><aside><h3>8086 exercise set</h3>{exercises.map(item => <button key={item.id} className={active.id === item.id ? "active" : ""} onClick={() => {setActiveExercise(item.id);setExerciseStartedAt(Date.now());setRevealed(false);}}><small>{item.type} · {item.difficulty}</small><strong>{item.title}</strong></button>)}</aside>
        <article className="mpi-assembly-task"><div className="mpi-assembly-meta"><span>{active.type}</span><span>{active.difficulty}</span><span>{topicNames[active.topicId-1]}</span></div><h3>{active.title}</h3><p>{active.prompt}</p><textarea spellCheck={false} value={code[active.id] ?? active.starter} onChange={event => setCode(current => ({...current,[active.id]:event.target.value}))} placeholder="Write your answer or trace here…" />
          <div className="mpi-learning-actions"><button className="secondary-action" onClick={() => setRevealed(value => !value)}>{revealed ? "Hide reference solution" : "Reveal reference solution"}</button><button className="primary-action" disabled={!!selfRated[active.id]} onClick={() => rateExercise(true)}>I solved it</button><button className="secondary-action" disabled={!!selfRated[active.id]} onClick={() => rateExercise(false)}>Need to review</button></div>
          {revealed && <div className="mpi-assembly-solution"><strong>Reference solution</strong><pre>{active.solution}</pre><p>{active.explanation}</p></div>}
          {selfRated[active.id] && <p className="mpi-learning-feedback">Recorded: {selfRated[active.id] === "solved" ? "solved" : "needs review"}. Your topic dashboard has been updated.</p>}
        </article>
      </div>
    </section>}
  </div>;
}
