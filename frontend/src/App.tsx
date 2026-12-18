import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { bankQuestions, courseNotes } from "./data/studyContent";
import { topicPracticeQuestions } from "./data/topicQuestionBank";
import { dsaSourceQuestions } from "./data/dsaSourceQuestions";
import { dsaPyqQuestions } from "./data/dsaPyqBank";
import { dsaNotes } from "./data/dsaNotes";
import { dsaDeepDive } from "./data/dsaDeepDive";
import { mpiQuestionBank } from "./mpiQuestionBank";
import { mpiPyqQuestions } from "./data/mpiPyqBank";
import { mpiTopicNotes, mpiSyllabusTopics, mpiNotesMeta } from "./data/mpiTopicNotes";
import { dsaPracticeTopics } from "./data/dsaPracticeBank";
import { DsaMasteryTracker, DsaExamSimulator, DsaAlgorithmVisualizer } from "./DsaTools";
import { DsaFormulaBank } from "./DsaFormulaBank";
import { DsaCodingArena } from "./DsaCodingArena";
import { DBMSNotes } from "./DBMSNotes";
import { DBMSCodingArena } from "./DBMSCodingArena";
import { DBMSPracticeHub } from "./DBMSPracticeHub";
import { MpiLab, MpiResources } from "./MpiLab";
import { MpiQuizGenerator } from "./MpiQuizGenerator";
import { MpiRevisionGenerator } from "./MpiRevisionGenerator";
import { MpiLearningTools } from "./MpiLearningTools";
import { QuestionSolution } from "./QuestionSolution";
import { AcademicEngineStudio } from "./AcademicEngineStudio";
import { PomodoroPanel, StudyPlanner, ProductivityOverview, NotesReaderToolbar, NextBestAction } from "./StudyTools";

const dsaTopicGroups = [
  "Asymptotic Analysis and Recurrences",
  "Sorting and Lower Bounds",
  "Selection and Median of Medians",
  "Stacks, Queues, Trees, and Heaps",
  "Hash Tables",
  "BST, AVL, and Red-Black Trees",
  "Greedy and Dynamic Programming",
  "Graphs and Shortest Paths",
] as const;

function canonicalDsaTopic(topic: string): string {
  const t = topic.toLowerCase();
  if (/asymptotic|complexity|recurrence|correctness|algorithm analysis/.test(t)) return dsaTopicGroups[0];
  if (/selection|median|order statistic/.test(t)) return dsaTopicGroups[2];
  if (/sort|sorting|lower bound|inversion/.test(t)) return dsaTopicGroups[1];
  if (/hash/.test(t)) return dsaTopicGroups[4];
  if (/binary search tree|red.black|avl|bst|tree|heap|priority queue|stack|queue|linked list|linear structure/.test(t)) {
    return /binary search tree|red.black|avl|bst/.test(t) ? dsaTopicGroups[5] : dsaTopicGroups[3];
  }
  if (/greedy|dynamic programming|\bdp\b/.test(t)) return dsaTopicGroups[6];
  if (/graph|shortest path|minimum spanning|dijkstra|bellman|prim|kruskal/.test(t)) return dsaTopicGroups[7];
  return dsaTopicGroups[0];
}

const mpiTopicGroups = [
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
] as const;

function mpiTopicForQuestion(topic: string, prompt: string): string {
  const t = topic.toLowerCase();
  const p = prompt.toLowerCase();
  if (/introduction to microprocessors|8086 system overview/.test(t)) return mpiTopicGroups[0];
  if (/architecture of 8086|registers, flags|memory segmentation/.test(t)) return mpiTopicGroups[1];
  if (/addressing modes|instruction groups/.test(t)) return mpiTopicGroups[2];
  if (/assembly programming/.test(t)) {
    if (/array|matrix|sort|search|fibonacci|factorial|checksum|application|case study/.test(p)) return mpiTopicGroups[4];
    return mpiTopicGroups[3];
  }
  if (/bus and memory|memory interfacing/.test(t)) {
    return /system design|minimum.mode|maximum.mode|complete interface|integrat/.test(p) ? mpiTopicGroups[9] : mpiTopicGroups[5];
  }
  if (/i\/o interfacing/.test(t)) {
    return /8255|8254|8259|adc|dac|timer|peripheral|stepper|seven.segment/.test(p) ? mpiTopicGroups[8] : mpiTopicGroups[6];
  }
  if (/8254 timer|8259 interrupt/.test(t)) {
    if (/dma/.test(p)) return mpiTopicGroups[11];
    if (/interrupt|8259|isr|vector|intr|nmi/.test(p)) return mpiTopicGroups[7];
    return mpiTopicGroups[8];
  }
  if (/interrupts, dma and data conversion/.test(t)) {
    if (/dma|8237|bus request|bus grant/.test(p)) return mpiTopicGroups[11];
    if (/adc|dac|8255|8254|8259|peripheral|timer/.test(p)) return mpiTopicGroups[8];
    return mpiTopicGroups[7];
  }
  if (/8086 architecture/.test(t)) return mpiTopicGroups[1];
  if (/addressing modes/.test(t)) return mpiTopicGroups[2];
  if (/8086 assembly|assembly language/.test(t)) return mpiTopicGroups[3];
  if (/memory interfacing/.test(t)) return mpiTopicGroups[5];
  if (/8255 ppi|8254 timer|peripheral/.test(t)) return mpiTopicGroups[8];
  if (/interrupt/.test(t)) return mpiTopicGroups[7];
  if (/dma/.test(t)) return mpiTopicGroups[11];
  if (/system design/.test(t)) return mpiTopicGroups[9];
  if (/80286|80386|80486|advanced processor/.test(t)) return mpiTopicGroups[10];
  if (/i\/o|input.output/.test(t)) return mpiTopicGroups[6];
  return mpiTopicGroups[0];
}

const completeBankQuestions = [
  ...bankQuestions.map((question) => question.subject === "CS F241"
    ? { ...question, topic: mpiTopicForQuestion(question.topic, question.prompt) }
    : question),
  ...topicPracticeQuestions.map((question) => question.subject === "CS F241"
    ? { ...question, topic: mpiTopicForQuestion(question.topic, question.prompt) }
    : question),
  ...dsaSourceQuestions,
  ...dsaPyqQuestions,
  ...mpiQuestionBank.map((question) => ({
    id: `f241-${question.topicId}-${question.number}`,
    subject: "CS F241",
    topic: mpiTopicGroups[question.topicId - 1] ?? mpiTopicGroups[0],
    prompt: question.text,
    type: "long" as const,
    marks: 5,
    difficulty: question.difficulty.toLowerCase() as "easy" | "medium" | "hard",
    source: `Supplied MPI question bank · [${question.sourceTag}]`,
    sourceKind: "textbook-reference" as const,
    answer: "",
  })),
  ...mpiPyqQuestions,
].map((question) => question.subject === "CS F211"
  ? { ...question, topic: canonicalDsaTopic(question.topic) }
  : question);
import {
  createSemester, createSubject, createTopic, createUnit,
  closeStudyDeskSession, getHealth, getOllamaStatus, listQuestions, listSemesters, listSubjects,
  listTopics, listUnits, updateTopic, listDsaPracticeProgress, saveDsaPracticeProgress,
  type StudyQuestion,
  type Subject, type Topic, type Unit,
} from "./services/api";

type View = "academic-engine" | "consistency" | "subjects" | "questions" | "analytics" | "syllabus" | "notes" | "pomodoro" | "planner" | "mpi-lab" | "mpi-resources" | "mpi-quiz" | "mpi-revision" | "mpi-learning" | "dsa-practice" | "dsa-coding" | "dsa-mastery" | "dsa-exam" | "dsa-visualizer" | "dsa-formulas" | "dbms-arena" | "dbms-labs" | "dbms-exam" | "dbms-analytics";
const courses = [
  { code: "CS F241", name: "Microprocessing & Interfacing" },
  { code: "CS F212", name: "Database Systems" },
  { code: "CS F211", name: "Data Structures & Algorithms" },
  { code: "BITS F225", name: "Environmental Studies" },
];


const evsSyllabus = [
  {
    title: "Lectures 1 — Multidisciplinary Nature of Environmental Studies",
    description: "Lecture 1 · Unit 1 · Bharucha textbook, Module 1",
    topics: [
      "Definition, scope and importance of environmental studies",
      "Need for public awareness",
      "Institutions and significant contributions of pioneers in environmental conservation",
    ],
  },
  {
    title: "Lectures 2–5 — Ecosystems",
    description: "Lectures 2–5 · Unit 3 · Bharucha textbook, Module 3",
    topics: [
      "Concept of ecosystems and their features",
      "Types of ecosystems",
      "Ecosystem functions",
      "Food chains and food webs",
      "Ecological pyramids",
    ],
  },
  {
    title: "Lectures 6–9 — Human Population and Environment",
    description: "Lectures 6–9 · Unit 7 · Bharucha textbook, Module 7",
    topics: [
      "Dynamics of natural populations",
      "Human population growth and health",
      "Role of information technology in environment and human health",
    ],
  },
  {
    title: "Lectures 10–14 — Biodiversity and Conservation",
    description: "Lectures 10–14 · Unit 4 · Bharucha textbook, Module 4",
    topics: [
      "Biodiversity and its levels",
      "Biodiversity hotspots",
      "Threats to biodiversity",
      "Endangered species",
      "Conservation of biodiversity",
    ],
  },
  {
    title: "Lectures 15–21 — Natural Resources and Human Impact",
    description: "Lectures 15–21 · Unit 2 · Bharucha textbook, Module 2",
    topics: [
      "Natural resources and associated problems",
      "Water resources",
      "Mineral resources",
      "Food resources",
      "Energy resources",
      "Land resources",
      "Role of an individual in conservation of natural resources",
    ],
  },
  {
    title: "Lectures 22–28 — Environmental Pollution",
    description: "Lectures 22–28 · Unit 5 · Bharucha textbook, Module 5",
    topics: [
      "Environmental pollution: definition, causes, effects and control measures",
      "Air pollution",
      "Water pollution",
      "Soil pollution",
      "Noise pollution",
      "Thermal pollution and nuclear hazards",
      "Solid waste management: urban and industrial wastes",
      "Waste-to-energy concept",
      "Environmental pollution case studies",
    ],
  },
  {
    title: "Lectures 29–35 — Environmental Management and Disaster Management",
    description: "Lectures 29–35 · syllabus topics spanning Modules 5 and 6",
    topics: [
      "Role of an individual in prevention of pollution",
      "Acts pertaining to the environment",
      "Issues involved in enforcement of environmental legislation",
      "Environmental Impact Assessment (EIA)",
      "Disaster management: floods",
      "Disaster management: earthquakes",
      "Disaster management: cyclones",
      "Disaster management: landslides",
    ],
  },
  {
    title: "Lectures 36–42 — Social Issues and the Environment",
    description: "Lectures 36–42 · Unit 6 · Bharucha textbook, Module 6",
    topics: [
      "Unsustainable and sustainable development",
      "Urban problems related to energy",
      "Water conservation, rainwater harvesting and watershed management",
      "Resettlement and rehabilitation of people: problems and concerns",
      "Environmental ethics: issues and possible solutions",
      "Wasteland reclamation",
      "Consumerism and waste products",
      "Global issues: climate change and nuclear accidents",
      "Public awareness and value education",
    ],
  },
];


const csSyllabi: Record<string, { title: string; description: string; topics: string[] }[]> = {
  "CS F212": [
    { title: "Lectures 1–2 — DBMS Introduction and Architecture", description: "T1 Chapters 1–2", topics: ["Database systems: purpose, characteristics and applications", "File-processing systems versus DBMS", "Database users and administrators", "Data models and schemas", "Three-schema architecture and data independence", "DBMS components and system architecture"] },
    { title: "Lectures 3–5 — Relational Model and Constraints", description: "T1 Chapter 5", topics: ["Relational model: relations, tuples, attributes and domains", "Relation schemas and instances", "Keys: superkeys, candidate keys and primary keys", "Entity integrity and referential integrity", "Relational constraints"] },
    { title: "Lectures 6–10 — SQL: DDL and DML", description: "T1 Chapters 6–7", topics: ["SQL data types and schema definition", "CREATE, ALTER and DROP", "INSERT, UPDATE and DELETE", "SELECT queries and filtering", "Joins and nested queries", "Aggregate functions and grouping", "Views and integrity constraints in SQL"] },
    { title: "Lectures 11–14 — Relational Algebra and Calculus", description: "T1 Chapter 8", topics: ["Relational algebra fundamentals", "Selection and projection", "Set operations and joins", "Division and relational algebra query formulation", "Tuple relational calculus", "Translating queries between relational algebra and calculus"] },
    { title: "Lectures 15–17 — ER/EER Modelling and Mapping", description: "T1 Chapters 3, 4 and 9", topics: ["Entity types, attributes and key attributes", "Relationships, cardinality and participation constraints", "Weak entity types", "ER diagrams and design choices", "Enhanced ER concepts: specialization and generalization", "Mapping ER/EER designs to relational schemas"] },
    { title: "Lectures 18–22 — Functional Dependencies and Normalization", description: "T1 Chapters 14–15", topics: ["Functional dependencies and attribute closure", "Candidate key computation", "Armstrong's axioms and inference", "1NF, 2NF and 3NF", "BCNF and decomposition", "Lossless-join and dependency preservation"] },
    { title: "Lectures 23–25 — Storage and File Organization", description: "T1 Chapter 16", topics: ["Physical database storage concepts", "Records, blocks and file organization", "Heap, sorted and hashed files", "Buffering and secondary storage considerations"] },
    { title: "Lectures 26–30 — Hashing, Indexing and B+ Trees", description: "T1 Chapters 16–17", topics: ["Primary, secondary and clustering indexes", "Dense and sparse indexes", "Multilevel indexing", "Static and dynamic hashing", "B-trees and B+ trees: search, insertion and deletion"] },
    { title: "Lectures 31–32 — Transactions and Schedules", description: "T1 Chapter 20", topics: ["Transaction concepts and ACID properties", "Transaction states and schedules", "Serial and concurrent schedules", "Conflict and view serializability"] },
    { title: "Lectures 33–35 — Concurrency Control", description: "T1 Chapter 21", topics: ["Concurrency problems and isolation", "Lock-based protocols and two-phase locking", "Deadlocks: prevention, detection and recovery", "Timestamp-based concurrency control"] },
    { title: "Lectures 36–37 — Database Recovery", description: "T1 Chapter 22", topics: ["Failure types and recovery concepts", "Log-based recovery", "Deferred and immediate database modification", "Checkpointing and recovery overview"] },
    { title: "Lectures 38–41 — Query Processing and Optimization", description: "T1 Chapters 18–19", topics: ["Query processing steps", "External sorting and join algorithms", "Query evaluation plans", "Cost estimation and query optimization", "Heuristic and cost-based optimization"] },
    { title: "Lecture 42 — Course Conclusion", description: "Course wrap-up and integration", topics: ["Integration and revision of database system concepts"] },
  ],
  "CS F211": [
    { title: "Algorithm Analysis", description: "CLRS, Introduction to Algorithms, 4th ed.", topics: ["Algorithm design and problem-solving framework", "Asymptotic notation: O, Ω and Θ", "Worst-case, average-case and best-case analysis", "Recurrences and solving recurrences", "Correctness arguments and loop invariants"] },
    { title: "Sorting and Order Statistics", description: "CLRS sorting and selection chapters", topics: ["Insertion sort and analysis", "Merge sort and divide-and-conquer analysis", "Quicksort and partitioning", "Heapsort and priority queues", "Linear-time sorting: counting, radix and bucket sort", "Selection and order statistics"] },
    { title: "Linear Data Structures", description: "CLRS data structures chapters", topics: ["Arrays and linked lists", "Stacks and their operations", "Queues and their operations", "Pointers and list operations", "Applications and complexity analysis"] },
    { title: "Trees, Heaps and Search Structures", description: "CLRS data structures chapters", topics: ["Tree terminology and traversals", "Binary search trees: search, insertion and deletion", "Heaps and priority queue operations", "Balanced search trees and red-black trees", "Skip lists and search structure operations"] },
    { title: "Hashing and Dictionaries", description: "CLRS hashing chapter", topics: ["Direct-address tables", "Hash functions and hash tables", "Collision resolution: chaining and open addressing", "Expected performance of hashing"] },
    { title: "Divide-and-Conquer and Greedy Algorithms", description: "CLRS algorithm design chapters", topics: ["Divide-and-conquer design paradigm", "Recurrence-based analysis", "Greedy-choice property and optimal substructure", "Activity selection and related greedy problems", "Huffman coding and greedy applications"] },
    { title: "Dynamic Programming", description: "CLRS dynamic programming chapter", topics: ["Optimal substructure and overlapping subproblems", "Memoization and tabulation", "Rod cutting and matrix-chain multiplication", "Longest common subsequence", "Dynamic programming problem formulation and reconstruction"] },
    { title: "Graph Algorithms", description: "CLRS graph algorithms chapters", topics: ["Graph representations and traversals", "Breadth-first search and depth-first search", "Topological sorting and strongly connected components", "Minimum spanning trees", "Shortest paths: single-source and all-pairs", "Dijkstra's and Bellman-Ford algorithms"] },
  ],
  "CS F241": [
    { title: "8086 Fundamentals and Architecture", description: "Brey, The Intel Microprocessors, 8th ed.", topics: ["Microprocessor-based systems and 8086 overview", "8086 architecture and functional units", "Register organization and flag register", "Memory segmentation and physical address calculation", "Minimum and maximum mode overview"] },
    { title: "8086 Instruction Set and Addressing Modes", description: "Brey, Chapters 3–6", topics: ["Data addressing modes", "Register, immediate, direct and indirect addressing", "Data transfer instructions", "Arithmetic and logical instructions", "Program control and branching instructions", "Stack, procedure and string operations"] },
    { title: "8086 Assembly Language Programming", description: "Brey, Chapters 7–8", topics: ["Assembly language program structure", "Assembler directives and operators", "Writing, assembling and debugging programs", "Loops, conditional branching and procedures", "Assembly language interfacing with high-level languages"] },
    { title: "8086 Hardware and Memory Interfacing", description: "Brey, Chapters 9–10", topics: ["8086 pin configuration and signals", "Bus cycles and timing concepts", "Address decoding and memory interfacing", "Memory devices and memory system design", "Interfacing RAM and ROM"] },
    { title: "I/O Interfacing and Programmable Peripherals", description: "Brey, Chapter 11 and course peripheral topics", topics: ["I/O address space and isolated versus memory-mapped I/O", "Basic input/output interfacing", "8255 Programmable Peripheral Interface", "8254 Programmable Interval Timer", "8259 Programmable Interrupt Controller"] },
    { title: "Interrupts and DMA", description: "Brey, Chapters 12–13", topics: ["Interrupt concepts and interrupt types", "Interrupt vector table and interrupt service routines", "Hardware and software interrupts", "8259 interrupt controller operation", "Direct Memory Access concepts and DMA controller operation"] },
    { title: "Data Conversion and System Design", description: "Course peripheral interfacing and system design topics", topics: ["ADC fundamentals and interfacing", "DAC fundamentals and interfacing", "Interfacing sensors and external devices", "Microprocessor-based system design and interfacing examples"] },
    { title: "Advanced Processor and Bus Concepts", description: "Brey, later processor and bus-interface chapters", topics: ["Coprocessor and numeric processing overview", "Bus interface concepts", "Overview of later Intel microprocessor architectures", "Comparison of processor generations and system-level features"] },
  ],
};

async function seedSyllabus(subjectId: number, units: { title: string; description: string; topics: string[] }[]): Promise<void> {
  const existing = await listUnits(subjectId);
  if (existing.length) return;
  for (const [unitIndex, unit] of units.entries()) {
    const createdUnit = await createUnit({ subject_id: subjectId, title: unit.title, position: unitIndex + 1, description: unit.description });
    for (const [topicIndex, topic] of unit.topics.entries()) {
      await createTopic({ unit_id: createdUnit.id, title: topic, position: topicIndex + 1 });
    }
  }
}

async function seedEvsSyllabus(subjectId: number): Promise<void> {
  const existing = await listUnits(subjectId);
  if (existing.length) return;
  for (const [unitIndex, unit] of evsSyllabus.entries()) {
    const createdUnit = await createUnit({
      subject_id: subjectId,
      title: unit.title,
      position: unitIndex + 1,
      description: unit.description,
    });
    for (const [topicIndex, topic] of unit.topics.entries()) {
      await createTopic({
        unit_id: createdUnit.id,
        title: topic,
        position: topicIndex + 1,
      });
    }
  }
}

let subjectBootstrap: Promise<Subject[]> | null = null;

async function bootstrapSubjects(): Promise<Subject[]> {
  await getHealth();
  let semesters = await listSemesters();
  let rows = await listSubjects();
  const normalizeCourseCode = (value: string) => value.replace(/\\s+/g, "").toUpperCase();
  let semester = semesters.find((item) => item.name.toLowerCase().includes("2-2"));
  if (!semester) {
    semester = await createSemester({ name: "Semester 2-2", academic_year: "2026-27", term: "2-2" });
    semesters = [...semesters, semester];
  }
  for (const course of courses) {
    if (!rows.some((subject) => normalizeCourseCode(subject.code) === normalizeCourseCode(course.code))) {
      const created = await createSubject({ semester_id: semester.id, code: course.code, name: course.name, credits: 3 });
      rows = [...rows, created];
    }
  }
  const resolved = courses.map((course) => rows.find((item) => normalizeCourseCode(item.code) === normalizeCourseCode(course.code))).filter((item): item is Subject => Boolean(item));
  // Render the workspace as soon as subjects are available. Syllabus seeding
  // can involve hundreds of API writes, so it must never block the initial screen.
  void Promise.all(resolved.map(async (subject) => {
    const code = subject.code.toUpperCase();
    if (code === "BITS F225") await seedEvsSyllabus(subject.id);
    else if (csSyllabi[code]) await seedSyllabus(subject.id, csSyllabi[code]);
  })).catch((err: unknown) => {
    console.error("StudyDesk syllabus background seeding failed:", err);
  });
  return resolved;
}

function App() {
  useEffect(() => {
    const handlePageHide = () => closeStudyDeskSession();
    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, []);

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [aiModels, setAiModels] = useState<string[]>([]);
  const [activeSubjectId, setActiveSubjectId] = useState<number | null>(null);
  const [view, setView] = useState<View>("questions");
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [bankTopic, setBankTopic] = useState("all");
  const [bankSearch, setBankSearch] = useState("");
  const [bankDifficulty, setBankDifficulty] = useState("all");
  const [unitTitle, setUnitTitle] = useState("");
  const [topicTitle, setTopicTitle] = useState("");
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedDsaChapterId, setSelectedDsaChapterId] = useState<string | null>(null);
  const [selectedMpiTopicId, setSelectedMpiTopicId] = useState<number | null>(null);
  const [practiceTopicId, setPracticeTopicId] = useState(dsaPracticeTopics[0].id);
  const [selectedDsaPracticeQuestion, setSelectedDsaPracticeQuestion] = useState<typeof dsaPracticeTopics[number]["questions"][number] | null>(null);
  const [practicePlatform, setPracticePlatform] = useState("all");
  const [practiceDifficulty, setPracticeDifficulty] = useState("all");
  const [practiceSearch, setPracticeSearch] = useState("");
  const [completedDsaProblems, setCompletedDsaProblems] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("studydesk-dsa-practice-completed") ?? "[]") as string[]; }
    catch { return []; }
  });
  const [marksBySubject] = useState<Record<number, { marks: string; total: string }>>(() => {
    try {
      return JSON.parse(localStorage.getItem("studydesk-current-marks") ?? "{}") as Record<number, { marks: string; total: string }>;
    } catch {
      return {};
    }
  });

  const activeSubject = subjects.find((subject) => subject.id === activeSubjectId) ?? null;
  const completedTopics = topics.filter((topic) => topic.status === "completed").length;
  const progress = topics.length ? Math.round((completedTopics / topics.length) * 100) : 0;
  const subjectBank = completeBankQuestions.filter((q) => q.subject === activeSubject?.code);
  const orderedBankTopics = activeSubject?.code === "CS F241"
    ? mpiTopicGroups.filter((topic) => subjectBank.some((q) => q.topic === topic))
    : [...new Set(subjectBank.map((q) => q.topic))].sort();
  const visibleBank = subjectBank.filter((q) => (bankTopic === "all" || q.topic === bankTopic) && (bankDifficulty === "all" || q.difficulty === bankDifficulty) && (!bankSearch.trim() || (q.prompt + " " + q.topic).toLowerCase().includes(bankSearch.toLowerCase())));
  const activePracticeTopic = dsaPracticeTopics.find((item) => item.id === practiceTopicId) ?? dsaPracticeTopics[0];
  const visiblePracticeQuestions = activePracticeTopic.questions.filter((question) =>
    (practicePlatform === "all" || question.platform === practicePlatform) &&
    (practiceDifficulty === "all" || question.difficulty.toLowerCase() === practiceDifficulty) &&
    (!practiceSearch.trim() || question.title.toLowerCase().includes(practiceSearch.toLowerCase()))
  );
  const totalDsaPracticeQuestions = dsaPracticeTopics.reduce((sum, item) => sum + item.questions.length, 0);
  const completedDsaPracticeCount = completedDsaProblems.length;

  useEffect(() => {
    localStorage.setItem("studydesk-current-marks", JSON.stringify(marksBySubject));
  }, [marksBySubject]);

  useEffect(() => {
    localStorage.setItem("studydesk-dsa-practice-completed", JSON.stringify(completedDsaProblems));
    window.dispatchEvent(new Event("studydesk-dsa-progress-updated"));
  }, [completedDsaProblems]);

  useEffect(() => {
    const controller = new AbortController();
    listDsaPracticeProgress(controller.signal).then(async (rows) => {
      if (controller.signal.aborted) return;
      if (rows.length > 0) {
        setCompletedDsaProblems(rows.filter((row) => row.completed).map((row) => row.problem_id));
        return;
      }
      // One-time migration of completion IDs saved by older StudyDesk versions.
      const legacyIds = (() => {
        try { return JSON.parse(localStorage.getItem("studydesk-dsa-practice-completed") ?? "[]") as string[]; }
        catch { return []; }
      })();
      const legacyProblems = dsaPracticeTopics.flatMap((topic) =>
        topic.questions.filter((question) => legacyIds.includes(question.id))
          .map((question) => ({ question, topicId: topic.id }))
      );
      if (legacyProblems.length) {
        await Promise.all(legacyProblems.map(({ question, topicId }) => saveDsaPracticeProgress({
          problem_id: question.id, topic_id: topicId, title: question.title,
          platform: question.platform, difficulty: question.difficulty, completed: true,
        })));
      }
    }).catch((err: unknown) => {
      if (!controller.signal.aborted) console.warn("Could not sync DSA progress:", err);
    });
    return () => controller.abort();
  }, []);

  async function toggleDsaProblem(question: typeof dsaPracticeTopics[number]["questions"][number], topicId: string, completed: boolean) {
    setCompletedDsaProblems((current) => completed
      ? current.filter((id) => id !== question.id)
      : current.includes(question.id) ? current : [...current, question.id]);
    try {
      await saveDsaPracticeProgress({
        problem_id: question.id, topic_id: topicId, title: question.title,
        platform: question.platform, difficulty: question.difficulty, completed,
      });
    } catch (err) {
      setError(err instanceof Error ? `Progress saved on this device but could not sync: ${err.message}` : "Progress could not sync to the backend.");
    }
  }

  useEffect(() => {
    let cancelled = false;
    if (!subjectBootstrap) subjectBootstrap = bootstrapSubjects();
    subjectBootstrap.then((rows) => { if (!cancelled) setSubjects(rows); })
      .catch((err: unknown) => {
        subjectBootstrap = null;
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not connect to StudyDesk. Check that the backend is running.");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!subjects.length) return;
    let cancelled = false;
    getOllamaStatus().then((status) => {
      if (!cancelled) setAiModels(status.models.map((item) => item.name));
    }).catch(() => {
      if (!cancelled) setAiModels([]);
    });
    return () => { cancelled = true; };
  }, [subjects]);

  useEffect(() => {
    if (!activeSubjectId) {
      setQuestions([]); setUnits([]); setTopics([]);
      return;
    }
    let cancelled = false;
    const subjectId = activeSubjectId;
    async function loadSubject() {
      try {
        const [qs, unitRows] = await Promise.all([
          listQuestions(undefined, subjectId), listUnits(subjectId),
        ]);
        const topicGroups = await Promise.all(unitRows.map((unit) => listTopics(unit.id)));
        if (cancelled) return;
        setQuestions(qs);
        setUnits(unitRows);
        setTopics(topicGroups.flat());
        setSelectedUnitId((current) => current && unitRows.some((unit) => unit.id === current) ? current : unitRows[0]?.id ?? null);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load subject.");
      }
    }
    void loadSubject();
    return () => { cancelled = true; };
  }, [activeSubjectId]);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError("");
    try { await action(); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function handleAddUnit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeSubjectId || !unitTitle.trim()) return;
    await run(async () => {
      const created = await createUnit({ subject_id: activeSubjectId, title: unitTitle.trim(), position: units.length + 1 });
      setUnits((current) => [...current, created]);
      setSelectedUnitId(created.id); setUnitTitle("");
    });
  }

  async function handleAddTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUnitId || !topicTitle.trim()) return;
    await run(async () => {
      const created = await createTopic({ unit_id: selectedUnitId, title: topicTitle.trim(), position: topics.filter((topic) => topic.unit_id === selectedUnitId).length + 1 });
      setTopics((current) => [...current, created]); setTopicTitle("");
    });
  }

  async function setTopicProgress(topic: Topic, status: Topic["status"]) {
    await run(async () => {
      const updated = await updateTopic(topic.id, { status });
      setTopics((current) => current.map((item) => item.id === updated.id ? updated : item));
    });
  }

  if (loading) return <main className="simple-app"><div className="simple-loading">Opening StudyDesk…</div></main>;

  return (
    <main className="simple-app">
      <header className="simple-header">
        <button className="simple-brand" onClick={() => { setActiveSubjectId(null); }}>StudyDesk</button>
        <span>2-2 · Personal academic workspace</span>
      </header>
      {error && <div className="simple-error" role="alert">{error}</div>}
      {!activeSubject ? (
        <section className="home-view">
          {view === "academic-engine" ? <><button className="back-link" onClick={() => setView("questions")}>← Back to home</button><AcademicEngineStudio subjects={subjects} /></> : view === "pomodoro" || view === "planner" ? <>
            <button className="back-link" onClick={() => setView("questions")}>← Back to home</button>
            {view === "pomodoro" ? <PomodoroPanel /> : <StudyPlanner />}
          </> : view === "consistency" ? <>
            <button className="back-link" onClick={() => setView("questions")}>← Back to home</button>
            <ProductivityOverview consistencyOnly models={aiModels} />
          </> : view === "subjects" ? <>
            <button className="back-link" onClick={() => setView("questions")}>← Back to home</button>
            <div className="home-dashboard-heading">
              <div><p className="simple-kicker">YOUR WORKSPACES</p><h1>My subjects</h1><p>Choose a subject to continue studying.</p></div>
              <span className="home-date">4 subjects</span>
            </div>
            <section className="home-subjects-section subject-picker-page">
              <div className="course-grid">
                {courses.map((course) => {
                  const subject = subjects.find((item) => item.code.replace(/\\s+/g, "").toUpperCase() === course.code.replace(/\\s+/g, "").toUpperCase());
                  return <button className="course-card" key={course.code} onClick={() => {
                    if (!subject) {
                      setError(`Could not find ${course.code} in the subject list. Refresh StudyDesk to retry loading subjects.`);
                      return;
                    }
                    setError("");
                    setActiveSubjectId(subject.id);
                    setView("questions");
                  }}>
                    <span className="course-code">{course.code}</span><strong>{course.name}</strong><span className="course-open">Open workspace <span aria-hidden="true">→</span></span>
                  </button>;
                })}
              </div>
            </section>
          </> : <>
            <div className="home-dashboard-layout">
              <aside className="home-action-rail" aria-label="Main actions">
                <p className="simple-kicker">QUICK ACCESS</p>
                <section className="home-quick-tools home-primary-actions">
                  <button onClick={() => setView("pomodoro")}><span className="home-tool-icon">◷</span><span><strong>Focus timer</strong><small>Start a focused session</small></span><b>→</b></button>
                  <button onClick={() => setView("planner")}><span className="home-tool-icon">▦</span><span><strong>Planner</strong><small>Organise your study week</small></span><b>→</b></button>
                  <button onClick={() => setView("subjects")}><span className="home-tool-icon">▤</span><span><strong>My subjects</strong><small>Open your four workspaces</small></span><b>→</b></button>
                   <button onClick={() => setView("consistency")}><span className="home-tool-icon">▦</span><span><strong>Consistency</strong><small>Review your study activity</small></span><b>→</b></button>
                </section>
              </aside>
              <div className="home-dashboard-main">
                <div className="home-dashboard-heading home-dashboard-heading-compact">
                  <div><p className="simple-kicker">YOUR STUDY SPACE</p><h1>{new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening"}</h1></div>
                  <span className="home-date">{new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}</span>
                </div>
                <button className="home-engine-launch" onClick={() => setView("academic-engine")}><span><b>AI Academic Engine</b><small>Generate questions · mock exams · PYQ analysis · answer evaluation</small></span><strong>Open studio →</strong></button>
                <NextBestAction onStartFocus={() => setView("pomodoro")} onOpenPlanner={() => setView("planner")} onOpenDsa={() => { const dsaSubject = subjects.find((item) => item.code.toUpperCase() === "CS F211"); if (dsaSubject) { setActiveSubjectId(dsaSubject.id); setView("dsa-practice"); } }} onOpenSubject={(subjectCode) => { const target = subjects.find((item) => item.code.toUpperCase() === subjectCode.toUpperCase()); if (target) { setActiveSubjectId(target.id); setView("syllabus"); } else { setView("planner"); } }} />
                <ProductivityOverview todayOnly onOpenPlanner={() => setView("planner")} />

               </div>
            </div>
          </>}
        </section>
      ) : (
        <section className="subject-view">
          <button className="back-link" onClick={() => { setActiveSubjectId(null); }}>← All subjects</button>
          <div className="subject-intro"><p className="simple-kicker">{activeSubject.code}</p><h1>{activeSubject.name}</h1></div>
          <nav className="subject-tabs" aria-label="Subject sections">
            {([{id:"questions",label:"Question bank"},{id:"notes",label:"Notes"},...(activeSubject.code === "CS F212" ? [{id:"dbms-labs" as View,label:"Learning Studio"},{id:"dbms-arena" as View,label:"Coding Arena"}] : []),...(activeSubject.code === "CS F241" ? [{id:"mpi-quiz" as View,label:"Quiz Generator"},{id:"mpi-revision" as View,label:"Revision Generator"},{id:"mpi-learning" as View,label:"Learning Centre"},{id:"mpi-lab" as View,label:"MPI Lab"},{id:"mpi-resources" as View,label:"Learning Resources"}] : []),...(activeSubject.code === "CS F211" ? [{id:"dsa-practice" as View,label:"DSA Practice"},{id:"dsa-mastery" as View,label:"Mastery Tracker"},{id:"dsa-exam" as View,label:"Exam Simulator"},{id:"dsa-visualizer" as View,label:"Algorithm Visualizer"},{id:"dsa-formulas" as View,label:"Formula Bank"}] : []),{id:"syllabus",label:"Syllabus"}] as {id:View;label:string}[]).map((tab) =>
              <button key={tab.id} className={view === tab.id ? "active" : ""} onClick={() => setView(tab.id)}>{tab.label}</button>
            )}
          </nav>

          {view === "mpi-quiz" && activeSubject.code === "CS F241" && <MpiQuizGenerator model={aiModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? aiModels.find((name) => !/(embed|nomic)/i.test(name)) ?? ""} />}
          {view === "mpi-revision" && activeSubject.code === "CS F241" && <MpiRevisionGenerator model={aiModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? aiModels.find((name) => !/(embed|nomic)/i.test(name)) ?? ""} />}
          {view === "mpi-learning" && activeSubject.code === "CS F241" && <MpiLearningTools />}
          {view === "mpi-lab" && activeSubject.code === "CS F241" && <MpiLab />}
          {view === "mpi-resources" && activeSubject.code === "CS F241" && <MpiResources />}

          {view === "questions" && <div className="simple-section question-bank-page">
            <div className="section-heading"><div><h2>Question bank</h2><p>Browse the complete practice bank for {activeSubject.name}, grouped by topic. Filter by question type, difficulty or keywords.</p></div><span>{subjectBank.length + questions.length} questions</span></div>
            <div className="bank-controls">
              <label className="bank-search">Search questions<input value={bankSearch} onChange={(event) => setBankSearch(event.target.value)} placeholder="Search topic or question text…"/></label>
              <label>Topic<select value={bankTopic} onChange={(event) => setBankTopic(event.target.value)}><option value="all">All topics</option>{orderedBankTopics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}</select></label>
              <label>Difficulty<select value={bankDifficulty} onChange={(event) => setBankDifficulty(event.target.value)}><option value="all">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
              <button type="button" className="small-link" onClick={() => { setBankSearch(""); setBankTopic("all"); setBankDifficulty("all"); }}>Clear filters</button>
            </div>
            <div className="bank-results"><div className="bank-results-heading"><h3>Practice questions by topic</h3><span>{visibleBank.length} of {subjectBank.length} curated questions shown</span></div>
              {orderedBankTopics.filter((topic) => visibleBank.some((q) => q.topic === topic)).map((topic) => <details className="bank-topic-group" key={topic} open={bankTopic === topic}>
                <summary className="bank-topic-heading"><h4>{topic}</h4><span>{visibleBank.filter((q) => q.topic === topic).length} questions</span></summary>
                <div className="bank-topic-questions">
                  {visibleBank.filter((q) => q.topic === topic).map((q, index) => <article className="bank-question" key={q.id}>
                    <div className="bank-meta"><span>Q{index + 1}</span><span>{q.type}</span><span>{q.marks} marks</span><span>{q.difficulty}</span><span>{q.sourceKind.replace("-", " ")}</span></div>
                    <p>{q.prompt}</p><small>{q.source}</small>{q.answer && <details><summary>Show answer / solution outline</summary><p>{q.answer}</p></details>}<QuestionSolution question={q.prompt} expectedAnswer={q.answer || undefined} subject={activeSubject.name} model={aiModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? aiModels.find((name) => !/(embed|nomic)/i.test(name)) ?? ""} compact />
                  </article>)}
                </div>
              </details>)}
              {!visibleBank.length && <p className="simple-empty">No questions match these filters. Try clearing the filters.</p>}
            </div>
            {questions.length > 0 && <section className="saved-question-group"><h3>Your saved questions</h3>{questions.map((q) => <article className="bank-question" key={`saved-${q.id}`}><div className="bank-meta"><span>Custom</span><span>{q.marks} marks</span></div><p>{q.prompt}</p>{q.answer_key !== null && q.answer_key !== undefined && <details><summary>Show answer / marking notes</summary><p>{String(q.answer_key)}</p></details>}<QuestionSolution question={q.prompt} expectedAnswer={q.answer_key === null || q.answer_key === undefined ? undefined : String(q.answer_key)} explanation={q.explanation ?? undefined} subject={activeSubject.name} model={aiModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? aiModels.find((name) => !/(embed|nomic)/i.test(name)) ?? ""} compact /></article>)}</section>}
          </div>}

          {view === "notes" && activeSubject.code === "CS F212" && <DBMSNotes />}
          {(view === "dbms-labs" || view === "dbms-exam" || view === "dbms-analytics") && activeSubject.code === "CS F212" && <DBMSPracticeHub model={aiModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? aiModels.find((name) => !/(embed|nomic)/i.test(name)) ?? ""} />}
          {view === "dbms-arena" && activeSubject.code === "CS F212" && <DBMSCodingArena model={aiModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? aiModels.find((name) => !/(embed|nomic)/i.test(name)) ?? ""} />}
          {view === "notes" && activeSubject.code === "CS F241" && <div className="simple-section notes-page mpi-notes-page"><NotesReaderToolbar />
            <div className="notes-cover"><p className="simple-kicker">CS F241 · TOPIC-WISE COURSE NOTES</p><h2>{mpiNotesMeta.title}</h2><p>Concept-first 8086 notes with worked examples, tables, diagrams to add as we progress, and exam checklists.</p><small>{mpiNotesMeta.textbook} · {mpiNotesMeta.scope}</small></div>
            {selectedMpiTopicId === null ? <div className="dsa-chapter-library"><div className="dsa-library-intro"><h3>Choose a syllabus topic</h3><p>We are building these topic by topic. Topic 1 is ready; the remaining topics will be developed in syllabus order.</p></div><div className="dsa-chapter-grid">{mpiSyllabusTopics.map((title, index) => { const topic = mpiTopicNotes.find((item) => item.id === index + 1); return <button className="dsa-chapter-tile" key={title} onClick={() => topic?.status === "ready" && setSelectedMpiTopicId(index + 1)} disabled={topic?.status !== "ready"}><span className="dsa-chapter-number">TOPIC {String(index + 1).padStart(2, "0")}</span><strong>{title}</strong><p>{topic?.status === "ready" ? "Complete notes available" : "In progress — not yet published"}</p><span className="dsa-chapter-meta">{topic?.sections.length ?? 0} learning sections <b>{topic?.status === "ready" ? "Open notes →" : "Coming next"}</b></span></button>; })}</div></div> : mpiTopicNotes.filter((topic) => topic.id === selectedMpiTopicId).map((topic) => <article className="dsa-chapter mpi-topic-notes" key={topic.id}><button className="dsa-back-to-chapters" onClick={() => setSelectedMpiTopicId(null)}>← All MPI topics</button><div className="dsa-chapter-heading"><div><p className="simple-kicker">CS F241 · TOPIC {String(topic.id).padStart(2, "0")}</p><h2>{topic.title}</h2><p>Detailed explanation · worked examples · revision checklist</p></div><span>{topic.sections.length} sections</span></div>{topic.sections.map((section) => <section className="note-section" key={section.heading}><h3>{section.heading}</h3><p>{section.body}</p>{section.flow && <div className="dsa-flow-card mpi-flow-card"><h4>{section.flow.title}</h4><p>{section.flow.caption}</p><div className="dsa-flow-steps">{section.flow.steps.map((step, stepIndex) => <div className="dsa-flow-step-wrap" key={`${section.heading}-${stepIndex}`}><div className="dsa-flow-step"><span>{String(stepIndex + 1).padStart(2, "0")}</span><strong>{step}</strong></div>{stepIndex < (section.flow?.steps.length ?? 0) - 1 && <div className="dsa-flow-arrow" aria-hidden="true">↓</div>}</div>)}</div></div>}{section.diagram && <div className="mpi-diagram"><h4>{section.diagram.title}</h4><p>{section.diagram.caption}</p><div className="mpi-diagram-rows">{section.diagram.rows.map((row, rowIndex) => <div className="mpi-diagram-row" key={`${section.heading}-diagram-${rowIndex}`}>{row.map((cell, cellIndex) => <div className={cellIndex === 0 ? "mpi-diagram-node mpi-diagram-label" : "mpi-diagram-node"} key={cell}>{cell}</div>)}</div>)}</div></div>}{section.keyPoints && <ul>{section.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul>}{section.example && <div className="note-example"><strong>Worked example</strong><p>{section.example}</p></div>}{section.table && <div className="table-scroll"><table><tbody>{section.table.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => index === 0 ? <th key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>}</section>)}{topic.sources && <section className="note-section mpi-sources"><h3>Sources and further study</h3>{topic.sources.map((source) => <div key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a><p>{source.note}</p></div>)}</section>}</article>)}
          </div>}
          {view === "notes" && activeSubject.code === "CS F211" && <div className="simple-section notes-page dsa-notes-page"><NotesReaderToolbar />
            <div className="notes-cover"><p className="simple-kicker">CS F211 · VISUAL COURSE NOTES</p><h2>Data Structures & Algorithms</h2><p>Concept-first notes with worked examples, visual tables, pseudocode and exam checklists.</p><small>Balanced depth · CLRS-led · Supplemented by university lectures</small></div>
            {!selectedDsaChapterId ? <div className="dsa-chapter-library"><div className="dsa-library-intro"><h3>Choose a chapter</h3><p>Open a chapter to read its complete notes, diagrams, examples and revision checklist.</p></div><div className="dsa-chapter-grid">{dsaNotes.map((chapter, index) => <button className="dsa-chapter-tile" key={chapter.id} onClick={() => setSelectedDsaChapterId(chapter.id)}><span className="dsa-chapter-number">CHAPTER {String(index + 1).padStart(2, "0")}</span><strong>{chapter.title}</strong><p>{chapter.subtitle}</p><span className="dsa-chapter-meta">{chapter.sections.length + (dsaDeepDive[chapter.id]?.length ?? 0)} learning sections <b>Open notes →</b></span></button>)}</div></div> : dsaNotes.filter((chapter) => chapter.id === selectedDsaChapterId).map((chapter) => <article className="dsa-chapter" key={chapter.id}><button className="dsa-back-to-chapters" onClick={() => setSelectedDsaChapterId(null)}>← All chapters</button>
              <div className="dsa-chapter-heading"><div><p className="simple-kicker">CHAPTER</p><h2>{chapter.title}</h2><p>{chapter.subtitle}</p></div><span>{chapter.sections.length + (dsaDeepDive[chapter.id]?.length ?? 0)} sections</span></div>
              <div className="dsa-outcomes"><strong>What you should be able to do</strong><ul>{chapter.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul></div>
              {[...chapter.sections, ...(dsaDeepDive[chapter.id] ?? [])].map((section) => <section className="dsa-note-section" key={section.id}>
                <div className="dsa-section-heading"><h3>{section.title}</h3><p>{section.summary}</p></div>
                {section.flow && <div className="dsa-flow-card"><h4>{section.flow.title}</h4><p>{section.flow.caption}</p><div className="dsa-flow-steps">{section.flow!.steps.map((step, stepIndex) => <div className="dsa-flow-step-wrap" key={step}><div className="dsa-flow-step"><span>{String(stepIndex + 1).padStart(2, "0")}</span><strong>{step}</strong></div>{stepIndex < (section.flow?.steps.length ?? 0) - 1 && <div className="dsa-flow-arrow" aria-hidden="true">↓</div>}</div>)}</div></div>}
                <div className="dsa-note-blocks">{section.blocks.map((block, index) => {
                  if (block.kind === "text") return <div className="dsa-note-card" key={index}>{block.title && <h4>{block.title}</h4>}<p>{block.body}</p></div>;
                  if (block.kind === "bullets") return <div className="dsa-note-card" key={index}>{block.title && <h4>{block.title}</h4>}<ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul></div>;
                  if (block.kind === "formula") return <div className="dsa-formula-card" key={index}><h4>{block.title}</h4><code>{block.formula}</code><p>{block.note}</p></div>;
                  if (block.kind === "example") return <div className="dsa-example-card" key={index}><h4>{block.title}</h4><p className="dsa-problem">{block.problem}</p><ol>{block.steps.map((step) => <li key={step}>{step}</li>)}</ol><p className="dsa-conclusion">{block.conclusion}</p></div>;
                  if (block.kind === "table") return <div className="dsa-table-card" key={index}><h4>{block.title}</h4><div className="dsa-table-scroll"><table><thead><tr>{block.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{block.rows.map((row, ri) => <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>)}</tbody></table></div></div>;
                  return <div className="dsa-code-card" key={index}><h4>{block.title}</h4><pre><code>{block.code}</code></pre><p>{block.explanation}</p></div>;
                })}</div>
                {section.videos && section.videos.length > 0 && <aside className="dsa-recommended-videos"><div className="dsa-video-heading"><span>WATCH TO UNDERSTAND</span><h4>Recommended videos</h4></div><div className="dsa-video-list">{section.videos.map((video) => <a key={video.label} href={video.url} target="_blank" rel="noreferrer"><strong>{video.label}</strong><span>{video.use}</span></a>)}</div></aside>}
              </section>)}
              <section className="dsa-exam-card"><h3>Exam answer checklist</h3><ul>{chapter.examChecklist.map((item) => <li key={item}>{item}</li>)}</ul></section>
              <section className="dsa-sources"><h3>Sources used to build this chapter</h3>{chapter.sources.map((source) => <div key={source.label}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a><p>{source.use}</p></div>)}</section>
            </article>)}
          </div>}
          {view === "dsa-practice" && activeSubject.code === "CS F211" && <div className="simple-section dsa-practice-page">
            <div className="dsa-practice-hero">
              <div><p className="simple-kicker">CS F211 · PROBLEM SOLVING TRACK</p><h2>Codeforces &amp; LeetCode practice</h2><p>Topic-wise practice mapped to the DSA notes. Open a problem in the StudyDesk coding workspace or visit its original platform.</p></div>
              <div className="dsa-practice-total"><strong>{completedDsaPracticeCount}<span> / {totalDsaPracticeQuestions}</span></strong><small>PROBLEMS COMPLETED</small></div>
            </div>
            <div className="dsa-practice-topic-grid">
              {dsaPracticeTopics.map((item) => {
                const done = item.questions.filter((question) => completedDsaProblems.includes(question.id)).length;
                return <button type="button" key={item.id} className={practiceTopicId === item.id ? "dsa-practice-topic active" : "dsa-practice-topic"} onClick={() => { setPracticeTopicId(item.id); setPracticeSearch(""); }}>
                  <span>{item.questions.length} problems</span><strong>{item.title}</strong><div className="dsa-practice-progress"><i style={{width: (done / item.questions.length * 100) + "%"}} /></div><small>{done} / {item.questions.length} completed</small>
                </button>;
              })}
            </div>
            <section className="dsa-practice-list-panel">
              <div className="dsa-practice-list-heading"><div><p className="simple-kicker">TOPIC PRACTICE</p><h3>{activePracticeTopic.title}</h3><p>{activePracticeTopic.description}</p></div><strong>{activePracticeTopic.questions.filter((question) => completedDsaProblems.includes(question.id)).length}/{activePracticeTopic.questions.length}</strong></div>
              <div className="dsa-practice-filters">
                <label>Search<input value={practiceSearch} onChange={(event) => setPracticeSearch(event.target.value)} placeholder="Find a problem…" /></label>
                <label>Platform<select value={practicePlatform} onChange={(event) => setPracticePlatform(event.target.value)}><option value="all">Both platforms</option><option value="LeetCode">LeetCode</option><option value="Codeforces">Codeforces</option></select></label>
                <label>Difficulty<select value={practiceDifficulty} onChange={(event) => setPracticeDifficulty(event.target.value)}><option value="all">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
                <span>{visiblePracticeQuestions.length} shown</span>
              </div>
              <div className="dsa-practice-questions">
                {visiblePracticeQuestions.map((question) => {
                  const done = completedDsaProblems.includes(question.id);
                  return <article className={done ? "dsa-practice-question completed" : "dsa-practice-question"} key={question.id}>
                    <label className="dsa-practice-check"><input type="checkbox" checked={done} onChange={() => void toggleDsaProblem(question, activePracticeTopic.id, !done)} /><span>{done ? "Completed" : "Mark solved"}</span></label>
                    <div className="dsa-practice-question-main"><strong>{question.title}</strong><div><span className={question.platform === "LeetCode" ? "platform-pill leetcode" : "platform-pill codeforces"}>{question.platform}</span><span className={"difficulty-pill " + question.difficulty.toLowerCase()}>{question.difficulty}</span></div></div>
                    <div className="dsa-practice-actions"><button type="button" onClick={() => { setSelectedDsaPracticeQuestion(question); setView("dsa-coding"); }}>Solve in StudyDesk</button><a href={question.url} target="_blank" rel="noreferrer">Original ↗</a></div>
                  </article>;
                })}
                {visiblePracticeQuestions.length === 0 && <div className="dsa-practice-empty">No problems match these filters.</div>}
              </div>
            </section>
            <p className="dsa-practice-footnote">Your solved checklist syncs to the StudyDesk backend and is also cached in this browser. The links open the original problem pages; StudyDesk does not submit code to either platform.</p>
          </div>}
          {view === "dsa-coding" && activeSubject.code === "CS F211" && selectedDsaPracticeQuestion && <DsaCodingArena question={selectedDsaPracticeQuestion} onBack={() => setView("dsa-practice")} />}
          {view === "dsa-mastery" && activeSubject.code === "CS F211" && <DsaMasteryTracker completedIds={completedDsaProblems} />}
          {view === "dsa-exam" && activeSubject.code === "CS F211" && <DsaExamSimulator model={aiModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? aiModels.find((name) => !/(embed|nomic)/i.test(name)) ?? ""} />}
          {view === "dsa-visualizer" && activeSubject.code === "CS F211" && <DsaAlgorithmVisualizer />}
          {view === "dsa-formulas" && activeSubject.code === "CS F211" && <DsaFormulaBank />}
          {view === "notes" && activeSubject.code !== "CS F211" && <div className="simple-section notes-page"><NotesReaderToolbar />
            {courseNotes.filter((item) => item.subject === activeSubject.code).map((note) => <div key={note.subject}>
              <div className="notes-cover"><p className="simple-kicker">TEXTBOOK-BASED COURSE NOTES</p><h2>{note.title}</h2><p>{note.textbook}</p><small>{note.scope}</small></div>
              {note.sections.map((section) => <article className="note-section" key={section.heading}>
                <h3>{section.heading}</h3><p>{section.body}</p>
                {section.keyPoints && <ul>{section.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul>}
                {section.example && <div className="note-example"><strong>Example</strong><p>{section.example}</p></div>}
              </article>)}
              <div className="exam-checklist"><h3>Exam answer checklist</h3><ul>{note.examChecklist.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </div>)}
          </div>}
          {view === "syllabus" && <div className="simple-section">
            <div className="section-heading"><div><h2>Syllabus</h2><p>Track units and topics as you study.</p></div><span>{progress}% complete</span></div>
            <form className="inline-add" onSubmit={handleAddUnit}><input value={unitTitle} onChange={(event) => setUnitTitle(event.target.value)} placeholder="Add a unit…" required/><button disabled={busy}>Add unit</button></form>
            {units.map((unit) => <section className="unit-block" key={unit.id}>
              <div className="unit-title"><strong>{unit.title}</strong><span>{topics.filter((topic) => topic.unit_id === unit.id && topic.status === "completed").length}/{topics.filter((topic) => topic.unit_id === unit.id).length} completed</span></div>
              {topics.filter((topic) => topic.unit_id === unit.id).map((topic) => <label className="syllabus-topic" key={topic.id}><input type="checkbox" checked={topic.status === "completed"} onChange={(event) => void setTopicProgress(topic, event.target.checked ? "completed" : "not_started")}/><span>{topic.title}</span></label>)}
              {selectedUnitId === unit.id && <form className="inline-add topic-add" onSubmit={handleAddTopic}><input value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} placeholder="Add a topic…" required/><button disabled={busy}>Add topic</button></form>}
              <button className="small-link" onClick={() => setSelectedUnitId(unit.id)}>{selectedUnitId === unit.id ? "Adding topics here" : "Add topic to this unit"}</button>
            </section>)}
            {!units.length && <p className="simple-empty">Add your first unit to start tracking the syllabus.</p>}
          </div>}


        </section>
      )}
    </main>
  );
}

export default App;
