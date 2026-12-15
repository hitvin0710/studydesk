import { FormEvent, useEffect, useState } from "react";
import {
  createSemester,
  createSubject,
  getHealth,
  listSemesters,
  listSubjects,
  type Semester,
  type Subject,
} from "./services/api";

type Connection = "checking" | "online" | "offline";

const navItems = ["Overview", "My subjects", "Knowledge base", "Question studio", "Examinations", "Study planner"];

function App() {
  const [connection, setConnection] = useState<Connection>("checking");
  const [version, setVersion] = useState("");
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [semesterName, setSemesterName] = useState("");
  const [academicYear, setAcademicYear] = useState("2026-27");
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [credits, setCredits] = useState("3");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [showSemesterForm, setShowSemesterForm] = useState(false);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refreshAcademicData(signal?: AbortSignal) {
    const [semesterRows, subjectRows] = await Promise.all([listSemesters(signal), listSubjects(signal)]);
    setSemesters(semesterRows);
    setSubjects(subjectRows);
    if (semesterRows.length && !selectedSemester) setSelectedSemester(String(semesterRows[0].id));
  }

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getHealth(controller.signal), listSemesters(controller.signal), listSubjects(controller.signal)])
      .then(([health, semesterRows, subjectRows]) => {
        setConnection("online");
        setVersion(health.version);
        setSemesters(semesterRows);
        setSubjects(subjectRows);
        if (semesterRows.length) setSelectedSemester(String(semesterRows[0].id));
      })
      .catch(() => {
        if (!controller.signal.aborted) setConnection("offline");
      });
    return () => controller.abort();
  }, []);

  async function handleCreateSemester(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await createSemester({ name: semesterName.trim(), academic_year: academicYear.trim() });
      setSemesters((current) => [created, ...current]);
      setSelectedSemester(String(created.id));
      setSemesterName("");
      setShowSemesterForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create semester.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSemester) return;
    setBusy(true);
    setError("");
    try {
      const created = await createSubject({
        semester_id: Number(selectedSemester),
        code: subjectCode.trim(),
        name: subjectName.trim(),
        credits: Number(credits),
      });
      setSubjects((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      setSubjectCode("");
      setSubjectName("");
      setCredits("3");
      setShowSubjectForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create subject.");
    } finally {
      setBusy(false);
    }
  }

  const visibleSubjects = subjects.filter((subject) => !selectedSemester || subject.semester_id === Number(selectedSemester));

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="StudyDesk home"><span className="brand-mark">S</span><span>study<span className="brand-muted">desk</span></span></a>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navItems.map((item, index) => <button className={index === 0 ? "nav-link selected" : "nav-link"} key={item} disabled={index !== 0}><span className="nav-symbol">{["◫", "▦", "▤", "✳", "▣", "▦"][index]}</span>{item}{index === 0 && <i />}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><span className="privacy-check">✓</span><div><strong>Your data stays local</strong><small>Private by default</small></div></div>
          <div className="profile"><span className="avatar">H</span><div><strong>My workspace</strong><small>Personal account</small></div></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="connection"><i className={connection} />{connection === "online" ? "Local system connected" : connection === "offline" ? "Backend disconnected" : "Connecting locally"}</div></header>
        <div className="page">
          <section className="welcome">
            <div><div className="eyebrow">✦ &nbsp; YOUR PERSONAL ACADEMIC OS</div><h1>Make every study session <em>count.</em></h1><p>A focused space to organize what you learn, understand what matters, and prepare with purpose.</p></div>
            <button className="primary" onClick={() => setShowSemesterForm((value) => !value)}>＋ &nbsp; Add a semester</button>
          </section>

          {error && <div className="error-banner" role="alert">{error}</div>}
          {showSemesterForm && <form className="inline-form" onSubmit={handleCreateSemester}>
            <div><strong>Create a semester</strong><small>Start by setting up your academic term.</small></div>
            <input aria-label="Semester name" placeholder="e.g. Semester 4" value={semesterName} onChange={(event) => setSemesterName(event.target.value)} required />
            <input aria-label="Academic year" placeholder="2026-27" value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} required />
            <button className="primary" disabled={busy}>{busy ? "Saving…" : "Save semester"}</button>
          </form>}

          <section className="stats" aria-label="Academic overview">
            <article className="stat"><div className="stat-top"><span className="stat-icon blue">▦</span><small>ACADEMICS</small></div><strong>{subjects.length}</strong><p>Active subjects</p><small className="hint">{semesters.length} semester(s) configured</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon purple">◎</span><small>PREPARATION</small></div><strong>0</strong><p>Topics mastered</p><small className="hint">Topic tracking is next</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon green">◷</span><small>CONSISTENCY</small></div><strong>0<small className="unit">h</small></strong><p>Study time recorded</p><small className="hint">Focus sessions coming next</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon amber">↗</span><small>PERFORMANCE</small></div><strong>—</strong><p>Practice accuracy</p><small className="hint">Complete a practice set to begin</small></article>
          </section>

          <section className="columns">
            <article className="panel getting-started">
              <div className="panel-heading"><div><small>ACADEMIC WORKSPACE</small><h2>My subjects</h2></div><button className="text-button" onClick={() => setShowSubjectForm((value) => !value)} disabled={!semesters.length}>＋ Add subject</button></div>
              <div className="subject-toolbar">
                <label htmlFor="semester-filter">Semester</label>
                <select id="semester-filter" value={selectedSemester} onChange={(event) => setSelectedSemester(event.target.value)} disabled={!semesters.length}>
                  {semesters.length === 0 && <option value="">No semesters yet</option>}
                  {semesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.name} · {semester.academic_year}</option>)}
                </select>
              </div>
              {showSubjectForm && <form className="subject-form" onSubmit={handleCreateSubject}>
                <input aria-label="Subject code" placeholder="Course code" value={subjectCode} onChange={(event) => setSubjectCode(event.target.value)} required />
                <input aria-label="Subject name" placeholder="Subject name" value={subjectName} onChange={(event) => setSubjectName(event.target.value)} required />
                <input aria-label="Credits" type="number" min="0" max="30" value={credits} onChange={(event) => setCredits(event.target.value)} required />
                <button className="primary" disabled={busy}>{busy ? "Saving…" : "Save subject"}</button>
              </form>}
              {visibleSubjects.length ? <div className="subject-list">{visibleSubjects.map((subject) => <div className="subject-row" key={subject.id}><span className="subject-mark">{subject.code.slice(0, 2).toUpperCase()}</span><div><strong>{subject.name}</strong><small>{subject.code}</small></div><span className="credit-pill">{subject.credits} credits</span></div>)}</div> : <div className="empty-state"><span>▦</span><strong>{semesters.length ? "No subjects in this semester yet" : "Your academic workspace starts here"}</strong><p>{semesters.length ? "Add your first subject to begin organizing its units and topics." : "Create a semester, then add the subjects you're taking."}</p><button className="text-button" onClick={() => semesters.length ? setShowSubjectForm(true) : setShowSemesterForm(true)}>{semesters.length ? "Add your first subject →" : "Create your first semester →"}</button></div>}
              <div className="data-note">Changes are saved to your local StudyDesk database.</div>
            </article>
            <div className="right-stack">
              <article className="panel ai-card"><span className="ai-mark">✳</span><small>LOCAL AI COMPANION</small><h2>Your learning, understood.</h2><p>Ask questions, generate practice, and learn from your own material with a private local AI tutor.</p><div className="ai-footer"><span>● &nbsp; Ollama integration planned</span><b>COMING SOON</b></div></article>
              <article className="panel system-card"><h3>⌁ &nbsp; System status</h3><div><span>Frontend</span><b className="ok">● Operational</b></div><div><span>Backend API</span><b className={connection === "online" ? "ok" : connection === "offline" ? "bad" : "pending"}>● {connection === "online" ? `Connected · v${version}` : connection === "offline" ? "Not connected" : "Checking"}</b></div><div><span>Data storage</span><b className={connection === "online" ? "ok" : "pending"}>● {connection === "online" ? "SQLite ready" : "Setup pending"}</b></div></article>
            </div>
          </section>
          <footer>STUDYDESK &nbsp; / &nbsp; YOUR SPACE TO THINK CLEARLY <span>LOCAL-FIRST · PRIVATE BY DESIGN</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
