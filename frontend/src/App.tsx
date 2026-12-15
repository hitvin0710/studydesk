import { useEffect, useState } from "react";
import { getHealth } from "./services/api";

type Connection = "checking" | "online" | "offline";

const navItems = ["Overview", "My subjects", "Knowledge base", "Question studio", "Examinations", "Study planner"];

function App() {
  const [connection, setConnection] = useState<Connection>("checking");
  const [version, setVersion] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getHealth(controller.signal)
      .then((health) => {
        setConnection("online");
        setVersion(health.version);
      })
      .catch(() => {
        if (!controller.signal.aborted) setConnection("offline");
      });
    return () => controller.abort();
  }, []);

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
            <button className="primary" disabled>＋ &nbsp; Add a subject</button>
          </section>

          <section className="stats" aria-label="Academic overview">
            <article className="stat"><div className="stat-top"><span className="stat-icon blue">▦</span><small>ACADEMICS</small></div><strong>—</strong><p>Active subjects</p><small className="hint">Add your semester to begin</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon purple">◎</span><small>PREPARATION</small></div><strong>—</strong><p>Topics mastered</p><small className="hint">Your progress builds over time</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon green">◷</span><small>CONSISTENCY</small></div><strong>0<small className="unit">h</small></strong><p>Study time recorded</p><small className="hint">Your focus sessions add up here</small></article>
            <article className="stat"><div className="stat-top"><span className="stat-icon amber">↗</span><small>PERFORMANCE</small></div><strong>—</strong><p>Practice accuracy</p><small className="hint">Complete a practice set to begin</small></article>
          </section>

          <section className="columns">
            <article className="panel getting-started">
              <div className="panel-heading"><div><small>GETTING STARTED</small><h2>Build your learning system</h2></div><span>01 / 03</span></div>
              <p className="description">Your workspace is ready. Start with the essentials and StudyDesk will grow around the way you learn.</p>
              <div className="steps">
                <div><b className="step-no blue">01</b><p><strong>Add your first semester</strong><small>Organize your academic year and courses</small></p><span>Start</span></div>
                <div><b className="step-no purple">02</b><p><strong>Build your knowledge base</strong><small>Keep textbooks, notes and papers together</small></p><span>Next</span></div>
                <div><b className="step-no green">03</b><p><strong>Prepare with practice</strong><small>Generate questions from your learning material</small></p><span>Later</span></div>
              </div>
              <span className="text-link">Your workspace is ready to configure ↗</span>
            </article>
            <div className="right-stack">
              <article className="panel ai-card"><span className="ai-mark">✳</span><small>LOCAL AI COMPANION</small><h2>Your learning, understood.</h2><p>Ask questions, generate practice, and learn from your own material with a private local AI tutor.</p><div className="ai-footer"><span>● &nbsp; Ollama integration planned</span><b>COMING SOON</b></div></article>
              <article className="panel system-card"><h3>⌁ &nbsp; System status</h3><div><span>Frontend</span><b className="ok">● Operational</b></div><div><span>Backend API</span><b className={connection === "online" ? "ok" : connection === "offline" ? "bad" : "pending"}>● {connection === "online" ? `Connected · v${version}` : connection === "offline" ? "Not connected" : "Checking"}</b></div><div><span>Data storage</span><b className="pending">● Setup pending</b></div></article>
            </div>
          </section>
          <footer>STUDYDESK &nbsp; / &nbsp; YOUR SPACE TO THINK CLEARLY <span>LOCAL-FIRST · PRIVATE BY DESIGN</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
