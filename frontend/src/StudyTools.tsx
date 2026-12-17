import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type FocusMode = "focus" | "short" | "long";
const durations: Record<FocusMode, number> = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };

type PlannerTask = { id: string; title: string; subject: string; date: string; done: boolean; priority: "Low" | "Medium" | "High" };

export function PomodoroPanel() {
  const [mode, setMode] = useState<FocusMode>("focus");
  const [seconds, setSeconds] = useState(durations.focus);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(() => Number(localStorage.getItem("studydesk-pomodoro-count") ?? 0));
  const [focusMinutes, setFocusMinutes] = useState(() => Number(localStorage.getItem("studydesk-focus-minutes") ?? 0));
  const [customMinutes, setCustomMinutes] = useState(25);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (seconds !== 0 || !running) return;
    setRunning(false);
    if (mode === "focus") {
      const nextCount = completed + 1;
      const nextMinutes = focusMinutes + customMinutes;
      setCompleted(nextCount);
      setFocusMinutes(nextMinutes);
      localStorage.setItem("studydesk-pomodoro-count", String(nextCount));
      localStorage.setItem("studydesk-focus-minutes", String(nextMinutes));
    }
  }, [seconds, running, mode, completed, focusMinutes, customMinutes]);

  function choose(next: FocusMode) {
    setMode(next);
    setRunning(false);
    setSeconds(next === "focus" ? customMinutes * 60 : durations[next]);
  }
  const clock = (value: number) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  const progress = 1 - seconds / (mode === "focus" ? customMinutes * 60 : durations[mode]);

  return <section className="study-tool-page">
    <div className="study-tool-heading"><div><p className="simple-kicker">FOCUS STUDIO</p><h2>Pomodoro timer</h2><p>Work in focused intervals, take deliberate breaks, and build consistency.</p></div><div className="focus-stats"><strong>{completed}</strong><span>sessions completed</span><strong>{Math.floor(focusMinutes / 60)}h {focusMinutes % 60}m</strong><span>total focus time</span></div></div>
    <div className="pomodoro-layout">
      <div className="pomodoro-card">
        <div className="pomodoro-modes">{(["focus", "short", "long"] as FocusMode[]).map((item) => <button key={item} className={mode === item ? "active" : ""} onClick={() => choose(item)}>{item === "focus" ? "Focus" : item === "short" ? "Short break" : "Long break"}</button>)}</div>
        <div className="pomodoro-clock" aria-live="polite"><svg viewBox="0 0 240 240" role="img" aria-label="Timer progress"><circle cx="120" cy="120" r="104"/><circle className="pomodoro-ring-progress" cx="120" cy="120" r="104" style={{ strokeDashoffset: 653.45 * (1 - progress) }}/></svg><div className="pomodoro-time"><strong>{clock(seconds)}</strong><span>{running ? "IN SESSION" : seconds === 0 ? "COMPLETE" : "READY WHEN YOU ARE"}</span></div></div>
        <div className="pomodoro-actions"><button className="primary" onClick={() => { if (running) { setRunning(false); } else { if (seconds === 0) setSeconds(mode === "focus" ? customMinutes * 60 : durations[mode]); setRunning(true); } }}>{running ? "Pause" : seconds === 0 ? "Start again" : "Start focus"}</button><button onClick={() => { setRunning(false); setSeconds(mode === "focus" ? customMinutes * 60 : durations[mode]); }}>Reset</button><button onClick={() => { setRunning(false); setSeconds(0); }}>Finish</button></div>
        <label className="pomodoro-custom">Focus length <select value={customMinutes} onChange={(event) => { const value = Number(event.target.value); setCustomMinutes(value); if (mode === "focus") { setRunning(false); setSeconds(value * 60); } }}>{[15,20,25,30,45,50,60].map((value) => <option key={value} value={value}>{value} minutes</option>)}</select></label>
      </div>
      <aside className="pomodoro-side"><h3>Your focus routine</h3><div><strong>01</strong><span>Focus for {customMinutes} minutes without switching tasks.</span></div><div><strong>02</strong><span>Take a 5-minute break away from your desk.</span></div><div><strong>03</strong><span>After four focus sessions, take a longer break.</span></div><p>Tip: choose one specific task before starting the timer. Your sessions and focus minutes are saved on this device.</p></aside>
    </div>
  </section>;
}

export function StudyPlanner() {
  const now = new Date();\n  const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
  const [tasks, setTasks] = useState<PlannerTask[]>(() => {
    try { return JSON.parse(localStorage.getItem("studydesk-planner-tasks") ?? "[]") as PlannerTask[]; } catch { return []; }
  });
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("General");
  const [date, setDate] = useState(today);
  const [priority, setPriority] = useState<PlannerTask["priority"]>("Medium");
  const [filter, setFilter] = useState<"all" | "today" | "upcoming" | "done">("today");
  useEffect(() => { localStorage.setItem("studydesk-planner-tasks", JSON.stringify(tasks)); }, [tasks]);
  const visible = useMemo(() => tasks.filter((task) => filter === "all" || (filter === "today" && task.date === today && !task.done) || (filter === "upcoming" && task.date > today && !task.done) || (filter === "done" && task.done)).sort((a,b) => a.date.localeCompare(b.date)), [tasks, filter, today]);
  const completed = tasks.filter((task) => task.done).length;
  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    setTasks((current) => [...current, { id: crypto.randomUUID(), title: title.trim(), subject, date, priority, done: false }]);
    setTitle("");
  }
  return <section className="study-tool-page">
    <div className="study-tool-heading"><div><p className="simple-kicker">PLAN YOUR WEEK</p><h2>Study planner</h2><p>Turn your syllabus into manageable daily actions.</p></div><div className="focus-stats"><strong>{tasks.length - completed}</strong><span>open tasks</span><strong>{completed}</strong><span>completed</span></div></div>
    <form className="planner-add" onSubmit={addTask}><label>Task<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Revise asymptotic analysis" required /></label><label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{["General","CS F211","CS F212","CS F241","BITS F225"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label><label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as PlannerTask["priority"])}><option>Low</option><option>Medium</option><option>High</option></select></label><button className="primary" type="submit">Add task</button></form>
    <div className="planner-toolbar"><div className="planner-filters">{(["today","upcoming","all","done"] as const).map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item === "done" ? "Completed" : item[0].toUpperCase()+item.slice(1)}</button>)}</div><span>{visible.length} tasks</span></div>
    <div className="planner-task-list">{visible.map((task) => <article className={task.done ? "planner-task done" : "planner-task"} key={task.id}><input type="checkbox" checked={task.done} onChange={() => setTasks((current) => current.map((item) => item.id === task.id ? {...item, done: !item.done} : item))}/><div className="planner-task-copy"><strong>{task.title}</strong><span>{task.subject} · {task.date}</span></div><span className={"planner-priority " + task.priority.toLowerCase()}>{task.priority}</span><button aria-label="Delete task" onClick={() => setTasks((current) => current.filter((item) => item.id !== task.id))}>Delete</button></article>)}{visible.length === 0 && <div className="planner-empty"><strong>Nothing here yet.</strong><p>Add a task above to start planning your study sessions.</p></div>}</div>
    <p className="planner-note">Tasks are stored locally in this browser. They are not yet synced to your backend or across devices.</p>
  </section>;
}
