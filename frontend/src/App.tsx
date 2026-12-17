import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  createManualQuestion, createSemester, createSubject, createTopic, createUnit, deleteDocument,
  getDocument, getHealth, listDocuments, listQuestions, listSemesters, listSubjects,
  listTopics, listUnits, updateTopic, uploadDocument,
  type DocumentDetail, type DocumentSummary, type StudyQuestion,
  type Subject, type Topic, type Unit,
} from "./services/api";

type View = "resources" | "questions" | "analytics" | "syllabus";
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
  let semester = semesters.find((item) => item.name.toLowerCase().includes("2-2"));
  if (!semester) {
    semester = await createSemester({ name: "Semester 2-2", academic_year: "2026-27", term: "2-2" });
    semesters = [...semesters, semester];
  }
  for (const course of courses) {
    if (!rows.some((subject) => subject.code.toUpperCase() === course.code)) {
      const created = await createSubject({ semester_id: semester.id, code: course.code, name: course.name, credits: 3 });
      rows = [...rows, created];
    }
  }
  const resolved = courses.map((course) => rows.find((item) => item.code.toUpperCase() === course.code)).filter((item): item is Subject => Boolean(item));
  const evs = resolved.find((item) => item.code.toUpperCase() === "BITS F225");
  if (evs) await seedEvsSyllabus(evs.id);
  return resolved;
}

function App() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeSubjectId, setActiveSubjectId] = useState<number | null>(null);
  const [view, setView] = useState<View>("resources");
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activeDocument, setActiveDocument] = useState<DocumentDetail | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [marks, setMarks] = useState("2");
  const [questionType, setQuestionType] = useState("short");
  const [questionTopic, setQuestionTopic] = useState("");
  const [unitTitle, setUnitTitle] = useState("");
  const [topicTitle, setTopicTitle] = useState("");
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const activeSubject = subjects.find((subject) => subject.id === activeSubjectId) ?? null;
  const subjectDocuments = useMemo(() => documents.filter((item) => item.subject_id === activeSubjectId), [documents, activeSubjectId]);
  const completedTopics = topics.filter((topic) => topic.status === "completed").length;
  const progress = topics.length ? Math.round((completedTopics / topics.length) * 100) : 0;

  useEffect(() => {
    let cancelled = false;
    if (!subjectBootstrap) subjectBootstrap = bootstrapSubjects();
    subjectBootstrap.then((rows) => { if (!cancelled) setSubjects(rows); })
      .catch((err: unknown) => { if (!cancelled) setError(err instanceof Error ? err.message : "Could not connect to StudyDesk."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!activeSubjectId) {
      setDocuments([]); setQuestions([]); setUnits([]); setTopics([]);
      return;
    }
    let cancelled = false;
    const subjectId = activeSubjectId;
    async function loadSubject() {
      try {
        const [allDocs, qs, unitRows] = await Promise.all([
          listDocuments(), listQuestions(undefined, subjectId), listUnits(subjectId),
        ]);
        const topicGroups = await Promise.all(unitRows.map((unit) => listTopics(unit.id)));
        if (cancelled) return;
        setDocuments(allDocs);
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

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || !activeSubjectId) return;
    await run(async () => {
      const saved = await uploadDocument(file, activeSubjectId);
      setDocuments((current) => [saved, ...current]);
      setFile(null);
      const input = document.getElementById("resource-file") as HTMLInputElement | null;
      if (input) input.value = "";
      setActiveDocument(await getDocument(saved.id));
    });
  }

  async function handleQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeSubjectId || !prompt.trim()) return;
    await run(async () => {
      const saved = await createManualQuestion({
        subject_id: activeSubjectId,
        topic_id: questionTopic ? Number(questionTopic) : undefined,
        prompt: prompt.trim(), answer_key: answer.trim() || undefined,
        marks: Number(marks), question_type: questionType,
      });
      setQuestions((current) => [saved, ...current]);
      setPrompt(""); setAnswer(""); setQuestionTopic(""); setMarks("2");
    });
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

  async function removeDocument(id: number) {
    await run(async () => {
      await deleteDocument(id);
      setDocuments((current) => current.filter((item) => item.id !== id));
      if (activeDocument?.id === id) setActiveDocument(null);
    });
  }

  if (loading) return <main className="simple-app"><div className="simple-loading">Opening StudyDesk…</div></main>;

  return (
    <main className="simple-app">
      <header className="simple-header">
        <button className="simple-brand" onClick={() => { setActiveSubjectId(null); setActiveDocument(null); }}>StudyDesk</button>
        <span>2-2 · Personal academic workspace</span>
      </header>
      {error && <div className="simple-error" role="alert">{error}</div>}
      {!activeSubject ? (
        <section className="home-view">
          <div className="home-intro"><p className="simple-kicker">SEMESTER 2-2</p><h1>Your subjects</h1><p>Choose a course to open its workspace.</p></div>
          <div className="course-grid">
            {courses.map((course) => {
              const subject = subjects.find((item) => item.code.toUpperCase() === course.code);
              return <button className="course-card" key={course.code} disabled={!subject} onClick={() => { setActiveSubjectId(subject?.id ?? null); setView("resources"); }}>
                <span className="course-code">{course.code}</span><strong>{course.name}</strong><span className="course-open">Open subject <span aria-hidden="true">→</span></span>
              </button>;
            })}
          </div>
          <p className="simple-footnote">Your resources, question bank and progress are stored locally on this device.</p>
        </section>
      ) : (
        <section className="subject-view">
          <button className="back-link" onClick={() => { setActiveSubjectId(null); setActiveDocument(null); }}>← All subjects</button>
          <div className="subject-intro"><p className="simple-kicker">{activeSubject.code}</p><h1>{activeSubject.name}</h1></div>
          <nav className="subject-tabs" aria-label="Subject sections">
            {([{id:"resources",label:"Resources"},{id:"questions",label:"Custom questions"},{id:"syllabus",label:"Syllabus"},{id:"analytics",label:"Analytics"}] as {id:View;label:string}[]).map((tab) =>
              <button key={tab.id} className={view === tab.id ? "active" : ""} onClick={() => { setView(tab.id); setActiveDocument(null); }}>{tab.label}</button>
            )}
          </nav>

          {view === "resources" && <div className="simple-section">
            <div className="section-heading"><div><h2>Resources</h2><p>Textbooks, lecture notes, slides and past papers for this subject.</p></div><span>{subjectDocuments.length} files</span></div>
            <form className="simple-upload" onSubmit={handleUpload}>
              <input id="resource-file" type="file" accept=".pdf,.pptx" onChange={(event) => setFile(event.target.files?.[0] ?? null)} required />
              <button type="submit" disabled={!file || busy}>{busy ? "Uploading…" : "Add resource"}</button>
            </form>
            <div className="resource-layout">
              <div className="resource-list">
                {subjectDocuments.length ? subjectDocuments.map((item) => <div className={activeDocument?.id === item.id ? "resource-row selected" : "resource-row"} key={item.id}>
                  <button onClick={() => void run(async () => setActiveDocument(await getDocument(item.id)))}><strong>{item.original_filename}</strong><small>{item.page_count} pages/slides · {(item.size_bytes / 1024 / 1024).toFixed(1)} MB</small></button>
                  <button className="remove-link" onClick={() => void removeDocument(item.id)} aria-label={`Delete ${item.original_filename}`}>Delete</button>
                </div>) : <p className="simple-empty">No resources added yet.</p>}
              </div>
              {activeDocument && <article className="resource-preview">
                <div className="preview-title"><strong>{activeDocument.original_filename}</strong><button onClick={() => setActiveDocument(null)}>Close</button></div>
                {activeDocument.pages.slice(0, 12).map((page) => <div className="preview-page" key={page.id}><small>PAGE / SLIDE {page.page_number}</small><p>{page.text || "No selectable text on this page."}</p></div>)}
              </article>}
            </div>
          </div>}

          {view === "questions" && <div className="simple-section">
            <div className="section-heading"><div><h2>Custom questions</h2><p>Create and keep your own practice questions. Nothing is generated automatically.</p></div><span>{questions.length} saved</span></div>
            <form className="question-form" onSubmit={handleQuestion}>
              <label>Question<textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Write your question…" required rows={3}/></label>
              <div className="question-fields">
                <label>Type<select value={questionType} onChange={(event) => setQuestionType(event.target.value)}><option value="short">Short answer</option><option value="long">Long answer</option><option value="numerical">Numerical</option><option value="proof">Proof</option><option value="mcq">MCQ</option><option value="true_false">True / False</option></select></label>
                <label>Marks<input type="number" min="0.5" max="100" step="0.5" value={marks} onChange={(event) => setMarks(event.target.value)} required/></label>
                <label>Topic<select value={questionTopic} onChange={(event) => setQuestionTopic(event.target.value)}><option value="">No topic selected</option>{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</select></label>
              </div>
              <label>Answer / marking notes <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Optional answer or marking notes…" rows={2}/></label>
              <button type="submit" disabled={busy || !prompt.trim()}>{busy ? "Saving…" : "Save question"}</button>
            </form>
            <div className="saved-questions">
              {questions.length ? questions.map((question) => <article className="saved-question" key={question.id}>
                <div className="saved-question-meta"><span>{question.question_type.replace("_", " ")}</span><span>{question.marks} marks</span></div>
                <p>{question.prompt}</p>
                {question.answer_key !== null && question.answer_key !== undefined && <details><summary>Show answer / marking notes</summary><p>{String(question.answer_key)}</p></details>}
              </article>) : <p className="simple-empty">Your saved questions will appear here.</p>}
            </div>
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

          {view === "analytics" && <div className="simple-section">
            <div className="section-heading"><div><h2>Subject analytics</h2><p>A simple snapshot of your work in {activeSubject.code}.</p></div></div>
            <div className="analytics-grid">
              <article><small>SYLLABUS COMPLETION</small><strong>{progress}%</strong><div className="progress-track"><i style={{width:`${progress}%`}}/></div><p>{completedTopics} of {topics.length} topics completed</p></article>
              <article><small>RESOURCES</small><strong>{subjectDocuments.length}</strong><p>Files in this subject library</p></article>
              <article><small>CUSTOM QUESTIONS</small><strong>{questions.length}</strong><p>Questions saved for practice</p></article>
              <article><small>UNITS</small><strong>{units.length}</strong><p>Units in your syllabus tracker</p></article>
            </div>
            <div className="analytics-note">Analytics are based on the resources, questions and syllabus progress you record in StudyDesk. No AI scoring or automatic predictions.</div>
          </div>}
        </section>
      )}
    </main>
  );
}

export default App;
