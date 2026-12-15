import { useEffect, useState } from "react";
import LearningStudio from "./LearningStudio";
import type { FormEvent } from "react";
import {
  createSemester, createSubject, createTopic, createUnit, deleteDocument, getDocument, getHealth,
  getOllamaStatus, listDocuments, listSemesters, listSubjects, listTopics, listUnits, updateTopic, uploadDocument,
  type DocumentDetail, type DocumentSummary, type OllamaStatus, type Semester, type Subject, type Topic, type Unit,
} from "./services/api";

type Connection = "checking" | "online" | "offline";
const navItems = ["Overview", "Subjects", "Library", "Learning studio"];

function mergeById<T extends { id: number }>(incoming: T[], current: T[]): T[] {
  const merged = new Map(incoming.map((item) => [item.id, item]));
  current.forEach((item) => merged.set(item.id, item));
  return [...merged.values()];
}

function App() {
  const [connection, setConnection] = useState<Connection>("checking");
  const [activeNav, setActiveNav] = useState(0);
  const [ollama, setOllama] = useState<OllamaStatus | null>(null);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [activeDocument, setActiveDocument] = useState<DocumentDetail | null>(null);
  const [librarySubjectId, setLibrarySubjectId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [semesterName, setSemesterName] = useState("");
  const [academicYear, setAcademicYear] = useState("2026-27");
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [credits, setCredits] = useState("3");
  const [unitTitle, setUnitTitle] = useState("");
  const [topicTitle, setTopicTitle] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null);
  const [showSemesterForm, setShowSemesterForm] = useState(false);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [showUnitForm, setShowUnitForm] = useState(false);
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getHealth(controller.signal), listSemesters(controller.signal), listSubjects(controller.signal), listDocuments(controller.signal)])
      .then(([, semesterRows, subjectRows, documentRows]) => {
        setConnection("online");
        setSemesters((current) => mergeById(semesterRows, current));
        setSubjects((current) => mergeById(subjectRows, current));
        setDocuments((current) => mergeById(documentRows, current));
        setSelectedSemester((current) => current || (semesterRows.length ? String(semesterRows[0].id) : ""));
        setLibrarySubjectId((current) => current ?? subjectRows[0]?.id ?? null);
      })
      .catch(() => { if (!controller.signal.aborted) setConnection("offline"); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getOllamaStatus(controller.signal)
      .then(setOllama)
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedSubject) { setUnits([]); setSelectedUnit(null); return; }
    const controller = new AbortController();
    listUnits(selectedSubject, controller.signal).then((rows) => {
      setUnits(rows);
      setSelectedUnit(rows[0]?.id ?? null);
    }).catch((err) => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load units."); });
    return () => controller.abort();
  }, [selectedSubject]);

  useEffect(() => {
    if (!selectedUnit) { setTopics([]); return; }
    const controller = new AbortController();
    listTopics(selectedUnit, controller.signal).then(setTopics)
      .catch((err) => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load topics."); });
    return () => controller.abort();
  }, [selectedUnit]);

  async function runAction(action: () => Promise<void>) {
    setBusy(true); setError("");
    try { await action(); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function handleCreateSemester(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runAction(async () => {
      const created = await createSemester({ name: semesterName.trim(), academic_year: academicYear.trim() });
      setSemesters((current) => [created, ...current]);
      setSelectedSemester(String(created.id));
      setSemesterName(""); setShowSemesterForm(false);
    });
  }

  async function handleCreateSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSemester) return;
    await runAction(async () => {
      const created = await createSubject({ semester_id: Number(selectedSemester), code: subjectCode.trim(), name: subjectName.trim(), credits: Number(credits) });
      setSubjects((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      setLibrarySubjectId(created.id);
      setSubjectCode(""); setSubjectName(""); setCredits("3"); setShowSubjectForm(false);
    });
  }

  async function handleCreateUnit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSubject) return;
    await runAction(async () => {
      const created = await createUnit({ subject_id: selectedSubject, title: unitTitle.trim(), position: units.length + 1 });
      setUnits((current) => [...current, created]);
      setSelectedUnit(created.id); setUnitTitle(""); setShowUnitForm(false);
    });
  }

  async function handleCreateTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUnit) return;
    await runAction(async () => {
      const created = await createTopic({ unit_id: selectedUnit, title: topicTitle.trim(), position: topics.length + 1 });
      setTopics((current) => [...current, created]);
      setTopicTitle(""); setShowTopicForm(false);
    });
  }

  async function handleUploadDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile || !librarySubjectId) return;
    await runAction(async () => {
      const created = await uploadDocument(selectedFile, librarySubjectId);
      setDocuments((current) => [created, ...current]);
      setSelectedFile(null);
      const input = document.getElementById("document-file") as HTMLInputElement | null;
      if (input) input.value = "";
      setActiveDocument(await getDocument(created.id));
    });
  }

  async function handleOpenDocument(documentId: number) {
    await runAction(async () => setActiveDocument(await getDocument(documentId)));
  }

  async function handleDeleteDocument(documentId: number) {
    await runAction(async () => {
      await deleteDocument(documentId);
      setDocuments((current) => current.filter((item) => item.id !== documentId));
      if (activeDocument?.id === documentId) setActiveDocument(null);
    });
  }

  async function handleTopicStatus(topic: Topic, status: Topic["status"]) {
    await runAction(async () => {
      const updated = await updateTopic(topic.id, { status });
      setTopics((current) => current.map((item) => item.id === updated.id ? updated : item));
    });
  }

  const visibleSubjects = subjects.filter((subject) => !selectedSemester || subject.semester_id === Number(selectedSemester));
  const activeSubject = subjects.find((subject) => subject.id === selectedSubject);
  const activeLibrarySubject = subjects.find((subject) => subject.id === librarySubjectId);
  const rackDocuments = documents.filter((item) => item.subject_id === librarySubjectId);
  const activeLibrarySubject = subjects.find((subject) => subject.id === librarySubjectId);
  const rackDocuments = documents.filter((item) => item.subject_id === librarySubjectId);

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="StudyDesk home"><span className="brand-mark">S</span><span>study<span className="brand-muted">desk</span></span></a>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navItems.map((item, index) => <button className={index === activeNav ? "nav-link selected" : "nav-link"} key={item} aria-current={index === activeNav ? "page" : undefined} onClick={() => setActiveNav(index)}><span className="nav-symbol">{["◫", "▦", "▤", "✳", "▣", "▦"][index]}</span>{item}{index === activeNav && <i />}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><span className="privacy-check">✓</span><div><strong>Your data stays local</strong><small>Private by default</small></div></div>
          <div className="profile"><span className="avatar">H</span><div><strong>My workspace</strong><small>Personal account</small></div></div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> <strong>{navItems[activeNav]}</strong></div><div className="connection"><i className={connection} />{connection === "online" ? "Local system connected" : connection === "offline" ? "Backend disconnected" : "Connecting locally"}</div></header>
        <div className="page">
          {error && <div className="error-banner" role="alert">{error}</div>}
          {activeNav === 0 && <>
            <section className="welcome" id="overview"><div><div className="eyebrow">STUDYDESK</div><h1>Your academic workspace.</h1><p>Keep your subjects, materials, practice and revision in one place.</p></div><button className="primary" onClick={() => { setActiveNav(1); setShowSemesterForm(true); }}>Add semester</button></section>
            <section className="stats" aria-label="Academic overview">
            <article className="stat"><div className="stat-top"><span className="stat-icon">01</span><small>ACADEMICS</small></div><strong>{subjects.length}</strong><p>Active subjects</p><small className="hint">{semesters.length} semester(s) configured</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon">02</span><small>PREPARATION</small></div><strong>{topics.filter((topic) => topic.status === "completed").length}</strong><p>Topics mastered</p><small className="hint">Across the selected subject</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon">03</span><small>SYLLABUS</small></div><strong>{topics.length ? Math.round((topics.filter((topic) => topic.status === "completed").length / topics.length) * 100) : 0}<small className="unit">%</small></strong><p>Selected unit completion</p><small className="hint">{topics.length} topic(s) in this unit</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon">04</span><small>PERFORMANCE</small></div><strong>—</strong><p>Practice accuracy</p><small className="hint">Complete a practice set to begin</small></article>
            </section>
            <div className="overview-links">
              <button onClick={() => setActiveNav(1)}><strong>Subjects</strong><span>Organise courses and syllabus</span></button>
              <button onClick={() => setActiveNav(2)}><strong>Library</strong><span>Manage PDFs and slide decks</span></button>
              <button onClick={() => setActiveNav(3)}><strong>Learning studio</strong><span>Make notes, practise and revise</span></button>
            </div>
          </>}
          {activeNav === 1 && <>
          <section className="page-heading"><div><small>ACADEMIC WORKSPACE</small><h1>Subjects</h1><p>Manage semesters, courses, units and topics.</p></div><button className="primary" onClick={() => setShowSemesterForm((value) => !value)}>Add semester</button></section>
          {showSemesterForm && <form className="inline-form" onSubmit={handleCreateSemester}><div><strong>Create a semester</strong><small>Start by setting up your academic term.</small></div><input aria-label="Semester name" placeholder="e.g. Semester 4" value={semesterName} onChange={(event) => setSemesterName(event.target.value)} required /><input aria-label="Academic year" placeholder="2026-27" value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} required /><button className="primary" disabled={busy}>{busy ? "Saving…" : "Save semester"}</button></form>}
          <section className="columns">
            <article className="panel getting-started" id="subjects">
              <div className="panel-heading"><div><small>ACADEMIC WORKSPACE</small><h2>My subjects</h2></div><button className="text-button" onClick={() => setShowSubjectForm((value) => !value)} disabled={!semesters.length}>＋ Add subject</button></div>
              <div className="subject-toolbar"><label htmlFor="semester-filter">Semester</label><select id="semester-filter" value={selectedSemester} onChange={(event) => { setSelectedSemester(event.target.value); setSelectedSubject(null); }} disabled={!semesters.length}>{semesters.length === 0 && <option value="">No semesters yet</option>}{semesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.name} · {semester.academic_year}</option>)}</select></div>
              {showSubjectForm && <form className="subject-form" onSubmit={handleCreateSubject}><input aria-label="Subject code" placeholder="Course code" value={subjectCode} onChange={(event) => setSubjectCode(event.target.value)} required /><input aria-label="Subject name" placeholder="Subject name" value={subjectName} onChange={(event) => setSubjectName(event.target.value)} required /><input aria-label="Credits" type="number" min="0" max="30" value={credits} onChange={(event) => setCredits(event.target.value)} required /><button className="primary" disabled={busy}>{busy ? "Saving…" : "Save subject"}</button></form>}
              {visibleSubjects.length ? <div className="subject-list">{visibleSubjects.map((subject) => <button className={selectedSubject === subject.id ? "subject-row active" : "subject-row"} key={subject.id} onClick={() => { setSelectedSubject(subject.id); setShowUnitForm(false); setShowTopicForm(false); }}><span className="subject-mark">{subject.code.slice(0, 2).toUpperCase()}</span><span className="subject-details"><strong>{subject.name}</strong><small>{subject.code}</small></span><span className="credit-pill">{subject.credits} credits</span></button>)}</div> : <div className="empty-state"><span>▦</span><strong>{semesters.length ? "No subjects in this semester yet" : "Your academic workspace starts here"}</strong><p>{semesters.length ? "Add your first subject to begin organizing its units and topics." : "Create a semester, then add the subjects you're taking."}</p><button className="text-button" onClick={() => semesters.length ? setShowSubjectForm(true) : setShowSemesterForm(true)}>{semesters.length ? "Add your first subject →" : "Create your first semester →"}</button></div>}
              {activeSubject && <section className="syllabus-panel">
                <div className="panel-heading"><div><small>SYLLABUS BUILDER</small><h2>{activeSubject.code} · {activeSubject.name}</h2></div><button className="text-button" onClick={() => setShowUnitForm((value) => !value)}>＋ Add unit</button></div>
                {showUnitForm && <form className="compact-form" onSubmit={handleCreateUnit}><input aria-label="Unit title" placeholder="e.g. Unit 1 — Introduction" value={unitTitle} onChange={(event) => setUnitTitle(event.target.value)} required /><button className="primary" disabled={busy}>Save unit</button></form>}
                {units.length === 0 ? <p className="muted-copy">No units yet. Add the first unit to start building this subject's syllabus.</p> : <div className="unit-layout">
                  <div className="unit-list">{units.map((unit) => <button key={unit.id} className={selectedUnit === unit.id ? "unit-choice active" : "unit-choice"} onClick={() => setSelectedUnit(unit.id)}><span>Unit {unit.position}</span><strong>{unit.title}</strong></button>)}</div>
                  <div className="topic-area">
                    <div className="topic-heading"><strong>{units.find((unit) => unit.id === selectedUnit)?.title ?? "Topics"}</strong><button className="text-button" onClick={() => setShowTopicForm((value) => !value)} disabled={!selectedUnit}>＋ Add topic</button></div>
                    {showTopicForm && <form className="compact-form" onSubmit={handleCreateTopic}><input aria-label="Topic title" placeholder="Topic name" value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} required /><button className="primary" disabled={busy}>Save topic</button></form>}
                    {topics.length ? <div className="topic-list">{topics.map((topic) => <div className="topic-row" key={topic.id}><span className={`topic-dot ${topic.status}`} /><span className="topic-name">{topic.title}</span><select aria-label={`Status for ${topic.title}`} value={topic.status} disabled={busy} onChange={(event) => void handleTopicStatus(topic, event.target.value as Topic["status"])}><option value="not_started">Not started</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></div>)}</div> : <p className="muted-copy">No topics in this unit yet. Add concepts, definitions, or problem types you need to study.</p>}
                  </div>
                </div>}
              </section>}
              <div className="data-note">Changes are saved to your local StudyDesk database.</div>
            </article>

          </section>
          </>}
          {activeNav === 2 && <>
          <section className="page-heading"><div><small>YOUR MATERIALS</small><h1>Library</h1><p>Store and review PDFs, textbooks, past papers and PowerPoint slides.</p></div></section>
          <section className="library-racks" aria-label="Subject library racks">
            <div className="rack-heading"><div><small>SUBJECT BOOKSHELVES</small><h2>Your subject racks</h2><p>Every subject has its own rack. Open one to upload and manage its materials.</p></div><span>{subjects.length} rack(s)</span></div>
            {subjects.length ? <div className="rack-grid">{subjects.map((subject) => {
              const count = documents.filter((item) => item.subject_id === subject.id).length;
              return <button key={subject.id} className={librarySubjectId === subject.id ? "rack-card active" : "rack-card"} onClick={() => { setLibrarySubjectId(subject.id); setActiveDocument(null); }}>
                <span className="rack-icon">▤</span><strong>{subject.name}</strong><small>{subject.code} · {subject.credits} credits</small><span className="rack-count">{count} document(s)</span>
              </button>;
            })}</div> : <div className="empty-state"><strong>No subject racks yet</strong><p>Add a subject in the Subjects section and its library rack will appear here automatically.</p><button className="text-button" onClick={() => setActiveNav(1)}>Go to Subjects →</button></div>}
          </section>
          {activeLibrarySubject && <section className="panel documents-panel" id="knowledge">
            <div className="panel-heading"><div><small>SUBJECT RACK · {activeLibrarySubject.code}</small><h2>{activeLibrarySubject.name}</h2></div><span>{rackDocuments.length} file(s)</span></div>
            <p className="muted-copy">Upload lecture PDFs, textbooks, past papers or PowerPoint slides for this subject. These files stay in this rack.</p>
            <form className="document-upload" onSubmit={handleUploadDocument}>
              <input id="document-file" aria-label="Choose PDF or PowerPoint" type="file" accept="application/pdf,.pdf,.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} />
              <button className="primary" disabled={busy || !selectedFile}>{busy ? "Processing…" : "Upload to this rack"}</button>
              <small>PDF or PPTX · Maximum 50 MB · Stored on this Mac</small>
            </form>
            <div className="document-layout">
              <div className="document-list">
                {rackDocuments.length ? rackDocuments.map((item) => <div className={activeDocument?.id === item.id ? "document-item active" : "document-item"} key={item.id}>
                  <button onClick={() => void handleOpenDocument(item.id)}><strong>{item.original_filename}</strong><small>{item.page_count} page(s)/slide(s) · {(item.size_bytes / 1024).toFixed(0)} KB</small></button>
                  <button className="delete-document" aria-label={`Delete ${item.original_filename}`} onClick={() => void handleDeleteDocument(item.id)}>Delete</button>
                </div>) : <p className="muted-copy">This rack is empty. Upload the first PDF or PowerPoint for {activeLibrarySubject.name}.</p>}
              </div>
              {activeDocument && activeDocument.subject_id === librarySubjectId && <div className="document-preview">
                <div className="document-preview-heading"><strong>{activeDocument.original_filename}</strong><span>{activeDocument.page_count} page(s)/slide(s)</span></div>
                {activeDocument.pages.map((page) => <article className="extracted-page" key={page.id}><small>PAGE / SLIDE {page.page_number}</small><p>{page.text.trim() || "No selectable text found on this page. Scanned-page OCR will be added in a later milestone."}</p></article>)}
              </div>}
            </div>
          </section>}
          </>}
          {activeNav === 3 && <LearningStudio models={ollama?.models.map((model) => model.name) ?? []} documents={documents} subjects={subjects} topics={topics} />}
          <footer>STUDYDESK <span>LOCAL-FIRST · PRIVATE BY DESIGN</span></footer>
        </div>
      </main>
    </div>
  );
}
export default App;
