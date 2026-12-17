import { useMemo, useState } from "react";

type Experiment = {
  id: number;
  title: string;
  environment: string;
  focus: string;
  exercises: string[];
  outcomes: string[];
};

const experiments: Experiment[] = [
  { id: 1, title: "Introduction to EMU 8086 Simulator", environment: "EMU8086", focus: "Simulator workflow, COM template, register and memory views, single-step execution, and basic 8-bit/16-bit addition.", exercises: ["1.1 — Add two 8-bit values in AL and BL; observe CF and AF before and after ADD.", "1.2 — Add 16-bit values 124FH and 0F010H in AX and BX; observe CF and AF."], outcomes: ["Open and create a COM-template program in EMU8086.", "Execute an ALP one instruction at a time.", "Inspect registers, memory, and carry-related flags."] },
  { id: 2, title: "Arithmetic Operations on 8086", environment: "EMU8086", focus: "Addition, subtraction, multiplication, and division on 8-bit and 16-bit values, with flag observation.", exercises: ["2.1 — 8-bit addition: FFH + 80H.", "2.2 — 16-bit addition: FFFFH + FF80H.", "2.3 — 8-bit subtraction: 34H − 21H.", "2.4 — 16-bit subtraction: 1334H − 1221H."], outcomes: ["Distinguish carry and signed overflow.", "Trace arithmetic results in registers.", "Record CF, SF, and OF after execution."] },
  { id: 3, title: "8086 Addressing Modes", environment: "8086 Hardware Kit", focus: "Using memory operands and identifying immediate, direct, register-indirect, and based/indexed addressing forms.", exercises: ["Practice problems include loading a word through SI and copying data using register-indirect addressing.", "Access DS:[BX + 1000H] and identify the addressing mode.", "Use the monitor commands to initialize memory and inspect registers."], outcomes: ["Identify the addressing mode from an instruction.", "Use SI/BX to access memory operands.", "Use S, SW, D, DW, X, G, and N monitor commands."] },
  { id: 4, title: "Simple Assembly Language Programs", environment: "EMU8086", focus: "Assembler directives and complete ALPs using arithmetic instructions and data-segment storage.", exercises: ["4.1 — Calculate final bank balance: (SB + DEP + INT) − WDR.", "4.2 — Convert temperature from Celsius to Fahrenheit.", "4.3 — Compute the factorial of an entered number."], outcomes: ["Structure an ALP with data and code.", "Store results in the data segment.", "Observe how MOV, ADD, and SUB affect flags."] },
  { id: 5, title: "ALPs Using Arithmetic and Logical Instructions", environment: "8086 Hardware Kit and EMU8086", focus: "Memory-based data processing, arithmetic/logical operations, and array generation.", exercises: ["5.1 — Sum of squares of the first n natural numbers.", "5.2 — 8-bit checksum: (x + (x << 3)) XOR (x >> 1).", "5.3 — Generate N terms of the Fibonacci series and store them in FIB_Out."], outcomes: ["Read inputs from specified memory locations.", "Use MUL, DIV, ADD, shifts, and XOR.", "Store and verify computed values in memory."] },
  { id: 6, title: "ALPs Based on Branch Instructions", environment: "EMU8086", focus: "Conditional branching and loops for array and numeric problems.", exercises: ["6.1 — Add corresponding elements of two 2×2 matrices.", "6.2 — Sort an array of bytes in ascending order using bubble sort.", "6.3 — Find the GCD of two numbers."], outcomes: ["Build loops with conditional and unconditional jumps.", "Trace array traversal and swaps.", "Verify results in memory."] },
  { id: 7, title: "ALPs Using String Instructions", environment: "EMU8086", focus: "String storage, copying, reversing, and display.", exercises: ["7.1 — Copy STR into STRCPY and display both strings.", "7.2 — Reverse STR into REVSTR and display both strings."], outcomes: ["Work with string length and memory buffers.", "Use 8086 string instructions appropriately.", "Verify output and memory after execution."] },
  { id: 8, title: "ALPs Using Procedures", environment: "EMU8086", focus: "Procedure calls, stack-based parameter passing, and in-place string reversal.", exercises: ["8.1 — Reverse a string in the same memory location and display both versions.", "8.2 — Compute RESULT = (A + B) − (E + D) using a NEAR procedure and stack parameters."], outcomes: ["Pass parameters using PUSH.", "Access stack parameters through BP.", "Understand CALL, RET, and stack cleanup."] },
  { id: 9, title: "Control a Stepper Motor Using 8255", environment: "8086 + 8255 PPI", focus: "Interface a stepper motor and control clockwise and anticlockwise rotation.", exercises: ["9.1 — Clockwise rotation using the 88H starting pattern, delay, and ROR.", "9.2 — Anticlockwise rotation using the 88H starting pattern, delay, and ROL."], outcomes: ["Initialize 8255 ports as outputs using control word 80H.", "Generate and rotate output patterns.", "Observe motor direction and document the final ALP."] },
  { id: 10, title: "Seven-Segment Display Using 8255", environment: "8086 + 8255 PPI", focus: "Display character segment codes and rotate four displayed characters.", exercises: ["10.1 — Send segment codes serially to Port B and generate a pulse on Port C.", "10.2 — Rotate four displayed characters clockwise using XCHG and a delay subroutine."], outcomes: ["Initialize 8255 as output ports.", "Use SI to access stored segment codes.", "Implement display and rotation subroutines."] },
];

const questionBankTopics = [
  "Basic arithmetic and flag tracing",
  "Addressing modes and memory operands",
  "Arithmetic expressions and number conversions",
  "Factorial, sum of squares, and Fibonacci",
  "Checksum and bitwise operations",
  "Array sorting, searching, and element processing",
  "GCD, LCM, and matrix addition",
  "BCD, binary, and Gray-code conversions",
  "String copy, reverse, and procedures",
  "8255 peripheral interfacing",
];

export function MpiLab() {
  const [selectedId, setSelectedId] = useState(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [completed, setCompleted] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("studydesk-mpi-lab-completed") || "[]"); } catch { return []; }
  });
  const [activePanel, setActivePanel] = useState<"experiments" | "question-bank" | "prep">("experiments");
  const selected = experiments.find((item) => item.id === selectedId) ?? experiments[0];
  const visible = useMemo(() => experiments.filter((item) => {
    const matchesSearch = (item.title + " " + item.focus + " " + item.exercises.join(" ")).toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || (filter === "done" ? completed.includes(item.id) : !completed.includes(item.id));
    return matchesSearch && matchesFilter;
  }), [search, filter, completed]);
  const toggleComplete = (id: number) => setCompleted((current) => {
    const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
    localStorage.setItem("studydesk-mpi-lab-completed", JSON.stringify(next));
    return next;
  });

  return <div className="simple-section mpi-lab-page">
    <header className="mpi-lab-hero">
      <div><p className="simple-kicker">CS F241 · PRACTICAL WORKSPACE</p><h2>MPI Lab</h2><p>Experiments, hardware-kit work, EMU8086 programs, and practical preparation — kept separate from MPI theory.</p></div>
      <div className="mpi-lab-progress"><strong>{completed.length}<span> / 10</span></strong><small>EXPERIMENTS COMPLETED</small><div className="progress-track"><i style={{ width: (completed.length / 10 * 100) + "%" }} /></div></div>
    </header>
    <nav className="mpi-lab-subtabs" aria-label="MPI lab sections">
      <button className={activePanel === "experiments" ? "active" : ""} onClick={() => setActivePanel("experiments")}>Experiments 1–10</button>
      <button className={activePanel === "question-bank" ? "active" : ""} onClick={() => setActivePanel("question-bank")}>Lab question bank</button>
      <button className={activePanel === "prep" ? "active" : ""} onClick={() => setActivePanel("prep")}>Practical checklist</button>
    </nav>
    {activePanel === "experiments" && <div className="mpi-lab-layout">
      <aside className="mpi-experiment-list">
        <div className="mpi-lab-controls"><input aria-label="Search experiments" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search experiments…" /><select aria-label="Filter experiments" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All experiments</option><option value="todo">Not completed</option><option value="done">Completed</option></select></div>
        {visible.map((item) => <button key={item.id} className={selectedId === item.id ? "mpi-experiment-item active" : "mpi-experiment-item"} onClick={() => setSelectedId(item.id)}><span>EXPERIMENT {String(item.id).padStart(2, "0")}</span><strong>{item.title}</strong><small>{item.environment}</small><i>{completed.includes(item.id) ? "Completed" : "Not started"}</i></button>)}
        {!visible.length && <p className="simple-empty">No experiments match this search.</p>}
      </aside>
      <article className="mpi-experiment-detail">
        <div className="mpi-detail-topline"><span>EXPERIMENT {String(selected.id).padStart(2, "0")}</span><span>{selected.environment}</span></div>
        <h3>{selected.title}</h3><p className="mpi-experiment-focus">{selected.focus}</p>
        <section><h4>Exercises in your lab sheet</h4><ol>{selected.exercises.map((exercise) => <li key={exercise}>{exercise}</li>)}</ol></section>
        <section><h4>What to be ready to demonstrate</h4><ul>{selected.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul></section>
        <label className="mpi-complete-toggle"><input type="checkbox" checked={completed.includes(selected.id)} onChange={() => toggleComplete(selected.id)} /><span>Mark Experiment {selected.id} as completed</span></label>
        <p className="mpi-source-note">This is the experiment index and preparation tracker. The original PDF handout is not embedded in this public repository.</p>
      </article>
    </div>}
    {activePanel === "question-bank" && <section className="mpi-question-bank"><div className="section-heading"><div><h3>MPI Lab Question Bank</h3><p>Topic index for the separate practical ALP question collection.</p></div><span>Practical revision</span></div><div className="mpi-question-topic-grid">{questionBankTopics.map((topic, index) => <article key={topic}><span>TOPIC {String(index + 1).padStart(2, "0")}</span><strong>{topic}</strong><p>Use this topic to group and revise the corresponding ALP questions from your question-bank PDF.</p></article>)}</div><p className="mpi-source-note">The question-bank PDF remains a separate source document. Individual question statements and solutions will be added only from the original handout, not reconstructed from topic labels.</p></section>}
    {activePanel === "prep" && <section className="mpi-practical-prep"><h3>Before you call a practical complete</h3><p>Use this checklist for each experiment. Completion of the experiment tracker is separate from these preparation checks.</p><ul><li>Program written and assembled without errors.</li><li>Program executed using the required simulator or hardware kit.</li><li>Registers, memory locations, and relevant flags checked.</li><li>Observed output recorded in the lab notebook.</li><li>Final ALP and any required screenshots saved.</li><li>Can explain the instruction sequence and expected result.</li></ul><div className="mpi-prep-note"><strong>Hardware experiments:</strong> For Experiments 9 and 10, also be ready to explain the 8255 control word, port configuration, output patterns, and observed peripheral behaviour.</div></section>}
  </div>;
}
