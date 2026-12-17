import { useMemo, useState } from "react";

type RevisionQuestion = {
  id: string;
  topicId: number;
  topic: string;
  kind: "Formula" | "Theory";
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

const topics = [
  "Introduction to Microprocessors and Microcomputers",
  "Architecture of 8086",
  "Assembly Language Programming: Part I",
  "Assembly Language Programming: Part II",
  "Assembly Language Programming: Part III — Examples and Practical Usage",
  "Memory Interface",
  "I/O Interface",
  "Interrupts",
  "Programmable Peripheral Devices: 8255, 8254, 8259, ADCs and DACs",
  "8086-Based System Design",
  "Advanced Processors: 80286 to 80486",
  "DMA Controller: Intel 8237",
];

const bank: RevisionQuestion[] = [
  { id:"1a",topicId:1,topic:topics[0],kind:"Formula",difficulty:"Easy",prompt:"A processor has 20 address lines and uses byte-addressable memory. What is its maximum address space?",options:["20 bytes","2^10 bytes","2^20 bytes (1 MiB)","20 MiB"],answer:2,explanation:"n address lines select 2^n distinct addresses. With 20 lines, capacity is 2^20 bytes = 1,048,576 bytes = 1 MiB." },
  { id:"1b",topicId:1,topic:topics[0],kind:"Theory",difficulty:"Easy",prompt:"Which statement best distinguishes a microprocessor from a microcomputer?",options:["A microprocessor includes all peripherals on-chip","A microprocessor is the CPU; a microcomputer is the complete system around it","A microcomputer is only a memory device","They are always interchangeable terms"],answer:1,explanation:"A microprocessor is the processing unit. A microcomputer combines it with memory, I/O interfaces and supporting circuitry." },
  { id:"2a",topicId:2,topic:topics[1],kind:"Formula",difficulty:"Medium",prompt:"In 8086, a segment base is 2450H and the offset is 1200H. What physical address is generated?",options:["24620H","25700H","3650H","25720H"],answer:1,explanation:"Physical address = segment × 10H + offset = 24500H + 1200H = 25700H." },
  { id:"2b",topicId:2,topic:topics[1],kind:"Theory",difficulty:"Easy",prompt:"Which register pair is used to form the physical address of an instruction fetch by default?",options:["SS:SP","DS:SI","CS:IP","ES:DI"],answer:2,explanation:"The code segment (CS) and instruction pointer (IP) together identify the next instruction." },
  { id:"3a",topicId:3,topic:topics[2],kind:"Theory",difficulty:"Easy",prompt:"Which 8086 addressing mode uses a constant value embedded in the instruction?",options:["Register indirect","Immediate","Based indexed","Direct memory"],answer:1,explanation:"Immediate addressing places the operand value directly in the instruction." },
  { id:"3b",topicId:3,topic:topics[2],kind:"Theory",difficulty:"Medium",prompt:"Which instruction copies the contents of the source operand into the destination without changing the source?",options:["XCHG","MOV","LEA","CMP"],answer:1,explanation:"MOV transfers a copy of the source operand to the destination. It does not perform an exchange." },
  { id:"4a",topicId:4,topic:topics[3],kind:"Theory",difficulty:"Medium",prompt:"Which flag indicates an unsigned arithmetic carry out of the most significant bit?",options:["OF","SF","CF","ZF"],answer:2,explanation:"Carry Flag (CF) records carry out in addition or borrow in subtraction, useful for unsigned arithmetic." },
  { id:"4b",topicId:4,topic:topics[3],kind:"Theory",difficulty:"Medium",prompt:"What is the main purpose of the CMP instruction?",options:["Subtract and store the result","Compare operands by updating flags as if subtracting","Copy one operand to another","Complement every bit"],answer:1,explanation:"CMP performs a subtraction for flag-setting but discards the arithmetic result." },
  { id:"5a",topicId:5,topic:topics[4],kind:"Formula",difficulty:"Medium",prompt:"A loop executes 250 times. Each iteration takes 8 clock cycles and the clock is 5 MHz. Ignoring other overhead, what is the execution time?",options:["0.04 ms","0.4 ms","4 ms","40 ms"],answer:1,explanation:"Total cycles = 250 × 8 = 2000. At 5 MHz, one cycle is 0.2 μs; time = 400 μs = 0.4 ms." },
  { id:"5b",topicId:5,topic:topics[4],kind:"Theory",difficulty:"Easy",prompt:"Which instruction is commonly used to repeat a string operation while the count register is nonzero?",options:["LOOP","REP","CALL","RET"],answer:1,explanation:"REP prefixes repeat supported string instructions according to the count in CX (with conditional variants for comparison strings)." },
  { id:"6a",topicId:6,topic:topics[5],kind:"Formula",difficulty:"Easy",prompt:"How many 8K × 8 memory chips are required to build a 32K × 8 memory module?",options:["2","4","8","16"],answer:1,explanation:"Depth expansion is 32K / 8K = 4 chips. The data width already matches at 8 bits." },
  { id:"6b",topicId:6,topic:topics[5],kind:"Theory",difficulty:"Medium",prompt:"Why is address decoding used in a memory interface?",options:["To increase the processor clock frequency","To select the intended memory chip or address range","To convert binary data to BCD","To refresh the instruction queue"],answer:1,explanation:"Address decoding examines address lines and generates chip-select signals for the device mapped to that address range." },
  { id:"7a",topicId:7,topic:topics[6],kind:"Theory",difficulty:"Easy",prompt:"Which instruction pair is associated with isolated I/O transfers on the 8086?",options:["MOV and XCHG","IN and OUT","PUSH and POP","JMP and CALL"],answer:1,explanation:"The 8086 uses IN and OUT instructions to transfer data through its separate I/O port address space." },
  { id:"7b",topicId:7,topic:topics[6],kind:"Theory",difficulty:"Medium",prompt:"In memory-mapped I/O, peripheral registers are:",options:["Accessed only through IN and OUT","Assigned addresses in the memory address space","Never decoded by address lines","Stored inside the instruction queue"],answer:1,explanation:"Memory-mapped devices occupy part of the memory address space and can be accessed using ordinary memory instructions." },
  { id:"8a",topicId:8,topic:topics[7],kind:"Formula",difficulty:"Medium",prompt:"The 8086 interrupt vector table begins at physical address 00000H. Each vector occupies 4 bytes. What is the starting address of type 21H?",options:["00021H","00054H","00084H","00210H"],answer:2,explanation:"Vector address = interrupt type × 4 = 21H × 4 = 84H, so the vector begins at 00084H." },
  { id:"8b",topicId:8,topic:topics[7],kind:"Theory",difficulty:"Easy",prompt:"What does an Interrupt Service Routine (ISR) do?",options:["Permanently changes the instruction set","Services the event that caused an interrupt, then returns control","Decodes every memory address","Refreshes dynamic RAM continuously"],answer:1,explanation:"An ISR is the program executed to handle an interrupt event. It typically saves/restores required state and returns using IRET on 8086." },
  { id:"9a",topicId:9,topic:topics[8],kind:"Theory",difficulty:"Medium",prompt:"Which 8255 operating mode provides strobed or handshaked I/O?",options:["Mode 0","Mode 1","Mode 2 only for all ports","Timer mode"],answer:1,explanation:"8255 Mode 1 provides strobed I/O with handshaking. Mode 2 supports bidirectional bus I/O on Port A." },
  { id:"9b",topicId:9,topic:topics[8],kind:"Theory",difficulty:"Medium",prompt:"Which device is primarily a programmable interval timer?",options:["8255","8259","8254","8237"],answer:2,explanation:"Intel 8254 is a programmable interval timer with three independent counters." },
  { id:"10a",topicId:10,topic:topics[9],kind:"Theory",difficulty:"Medium",prompt:"In 8086 maximum mode, which external controller is commonly used to help generate bus control signals?",options:["8288 bus controller","8255 PPI","8259 PIC","8237 DMA controller"],answer:0,explanation:"In maximum mode, the 8288 bus controller decodes status signals and generates the required bus command/control signals." },
  { id:"10b",topicId:10,topic:topics[9],kind:"Theory",difficulty:"Hard",prompt:"Why must chip-select logic consider both address range and device organisation in a system design?",options:["To guarantee all devices share one data width","To avoid address aliasing and select the correct device for each mapped range","To eliminate the need for control signals","To convert maximum mode into minimum mode"],answer:1,explanation:"Correct decoding maps each device to its intended range and prevents unintended multiple selections or mirrored addresses." },
  { id:"11a",topicId:11,topic:topics[10],kind:"Theory",difficulty:"Medium",prompt:"Which major architectural feature was introduced with the 80386 family?",options:["Only 8-bit registers","32-bit architecture and 32-bit registers","The first programmable interrupt controller","The first DMA controller"],answer:1,explanation:"The 80386 extended the x86 architecture to 32 bits, including 32-bit general-purpose registers and addressing capabilities." },
  { id:"11b",topicId:11,topic:topics[10],kind:"Theory",difficulty:"Hard",prompt:"What is the key role of the 80286 protected mode?",options:["Allowing only 8-bit arithmetic","Providing protected, descriptor-based memory management","Replacing all external memory with cache","Removing privilege separation"],answer:1,explanation:"80286 protected mode introduced descriptor-based addressing and protection mechanisms to support controlled multitasking environments." },
  { id:"12a",topicId:12,topic:topics[11],kind:"Theory",difficulty:"Easy",prompt:"What is the main purpose of a DMA controller?",options:["Execute arithmetic instructions","Transfer data between an I/O device and memory with reduced CPU involvement","Decode assembly mnemonics","Generate the system clock"],answer:1,explanation:"DMA allows data transfers between memory and I/O devices without the CPU moving every byte or word itself." },
  { id:"12b",topicId:12,topic:topics[11],kind:"Theory",difficulty:"Medium",prompt:"During a DMA transfer, what does the CPU typically do after granting the bus?",options:["Continues using the same bus simultaneously","Allows the DMA controller to become bus master for the transfer","Disables all memory","Executes the DMA data transfer instruction-by-instruction"],answer:1,explanation:"After bus arbitration, the DMA controller temporarily controls the system bus and performs the transfer." },
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MpiRevisionGenerator() {
  const [selectedTopics, setSelectedTopics] = useState<number[]>(topics.map((_, i) => i + 1));
  const [kind, setKind] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Mixed");
  const [count, setCount] = useState("10");
  const [questions, setQuestions] = useState<RevisionQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const available = useMemo(() => bank.filter(q => selectedTopics.includes(q.topicId)
    && (kind === "Mixed" || q.kind === kind)
    && (difficulty === "Mixed" || q.difficulty === difficulty)), [selectedTopics, kind, difficulty]);

  function generate() {
    const selected = shuffle(available).slice(0, Math.min(Number(count), available.length));
    setQuestions(selected);
    setAnswers({});
    setSubmitted(false);
  }

  const score = questions.filter(q => answers[q.id] === q.answer).length;
  const attempted = Object.keys(answers).length;

  return <div className="simple-section mpi-quiz-page mpi-revision-page">
    <div className="section-heading"><div><p className="simple-kicker">CS F241 · ACTIVE RECALL</p><h2>Revision Generator</h2><p>Quick MCQ practice for formulas, numerical relationships and core theory across the 12 syllabus topics.</p></div><span>{bank.length} revision MCQs</span></div>
    {!questions.length && <section className="mpi-quiz-setup">
      <h3>Build a revision set</h3>
      <p>Choose one or more topics. Formula and theory questions can be practised separately or mixed.</p>
      <div className="mpi-quiz-topic-grid">{topics.map((topic, i) => <label className="mpi-quiz-topic" key={topic}>
        <input type="checkbox" checked={selectedTopics.includes(i + 1)} onChange={e => setSelectedTopics(current => e.target.checked ? [...current, i + 1] : current.filter(id => id !== i + 1))}/>
        <span><strong>{topic}</strong><small>{bank.filter(q => q.topicId === i + 1).length} questions</small></span>
      </label>)}</div>
      <div className="mpi-revision-controls">
        <label>Question type<select value={kind} onChange={e => setKind(e.target.value)}><option>Mixed</option><option>Formula</option><option>Theory</option></select></label>
        <label>Difficulty<select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option>Mixed</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        <label>Questions<select value={count} onChange={e => setCount(e.target.value)}>{["5","10","15","20"].map(n => <option key={n}>{n}</option>)}</select></label>
      </div>
      <div className="mpi-quiz-format"><strong>Available: {available.length}</strong><span>Instant MCQ feedback after submission</span><span>Score and explanations included</span></div>
      <button className="primary-action" disabled={!selectedTopics.length || !available.length} onClick={generate}>Generate revision set</button>
    </section>}
    {!!questions.length && <section className="mpi-quiz-paper">
      <div className="mpi-quiz-paper-head"><div><p className="simple-kicker">CS F241 · REVISION SET</p><h3>Formula & Theory Check</h3><p>{questions.length} questions · {questions.map(q => q.topic).filter((v,i,a) => a.indexOf(v) === i).join(" · ")}</p></div><div className="mpi-quiz-timer"><small>QUESTIONS ANSWERED</small><strong>{attempted}/{questions.length}</strong></div></div>
      {questions.map((q,i) => <article className="mpi-revision-question" key={q.id}>
        <div className="mpi-quiz-question-head"><strong>Q{i+1}.</strong><span>{q.kind}</span><small>{q.difficulty}</small></div>
        <p>{q.prompt}</p>
        <div className="mpi-revision-options">{q.options.map((option,index) => <label key={option} className={submitted ? index === q.answer ? "correct" : answers[q.id] === index ? "incorrect" : "" : answers[q.id] === index ? "selected" : ""}>
          <input type="radio" name={q.id} value={index} checked={answers[q.id] === index} disabled={submitted} onChange={() => setAnswers(current => ({...current,[q.id]:index}))}/>
          <span>{String.fromCharCode(65+index)}.</span>{option}
        </label>)}</div>
        {submitted && <div className="mpi-revision-explanation"><strong>{answers[q.id] === q.answer ? "Correct" : "Review this one"}</strong><p>{q.explanation}</p></div>}
      </article>)}
      {!submitted ? <div className="mpi-revision-actions"><button className="primary-action" onClick={() => setSubmitted(true)}>Submit revision</button><button className="secondary-action" onClick={() => {setQuestions([]);setAnswers({});}}>Back to setup</button></div> : <div className="mpi-quiz-submitted"><strong>Score: {score}/{questions.length} ({Math.round(score/questions.length*100)}%)</strong><p>You answered {attempted} of {questions.length} questions. Review the explanations above, then generate another set.</p><button className="primary-action" onClick={() => {setQuestions([]);setAnswers({});setSubmitted(false);}}>Generate another set</button></div>}
    </section>}
  </div>;
}
