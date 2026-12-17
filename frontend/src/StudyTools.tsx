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
  const [weekOffset, setWeekOffset] = useState(0);
  const [tasks, setTasks] = useState<PlannerTask[]>(() => {
    try { return JSON.parse(localStorage.getItem("studydesk-planner-tasks") ?? "[]") as PlannerTask[]; } catch { return []; }
  });
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("General");
  const [date, setDate] = useState(() => localDate(new Date()));
  const [priority, setPriority] = useState<PlannerTask["priority"]>("Medium");

  useEffect(() => { localStorage.setItem("studydesk-planner-tasks", JSON.stringify(tasks)); }, [tasks]);

  const weekStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + weekOffset * 7);
    return d;
  }, [weekOffset]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + index);
    return d;
  }), [weekStart]);
  const weekEnd = days[6];
  const weekTasks = tasks.filter((task) => task.date >= localDate(weekStart) && task.date <= localDate(weekEnd));
  const completed = weekTasks.filter((task) => task.done).length;
  const weekLabel = `${weekStart.toLocaleDateString(undefined, { day: "numeric", month: "short" })} – ${weekEnd.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    setTasks((current) => [...current, { id: crypto.randomUUID(), title: title.trim(), subject, date, priority, done: false }]);
    setTitle("");
  }

  return <section className="study-tool-page weekly-planner">
    <div className="study-tool-heading"><div><p className="simple-kicker">PLAN YOUR WEEK</p><h2>Weekly study planner</h2><p>Map your study sessions across the week and keep every subject moving.</p></div><div className="focus-stats"><strong>{weekTasks.length}</strong><span>tasks this week</span><strong>{completed}/{weekTasks.length}</strong><span>completed</span></div></div>
    <form className="planner-add" onSubmit={addTask}>
      <label>What do you need to do?<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Revise asymptotic analysis" required /></label>
      <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{["General","CS F211","CS F212","CS F241","BITS F225"].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Day<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
      <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as PlannerTask["priority"])}><option>Low</option><option>Medium</option><option>High</option></select></label>
      <button className="primary" type="submit">Add to week</button>
    </form>
    <div className="weekly-toolbar">
      <div><button type="button" onClick={() => setWeekOffset((v) => v - 1)}>← Previous</button><button type="button" onClick={() => setWeekOffset(0)}>This week</button><button type="button" onClick={() => setWeekOffset((v) => v + 1)}>Next →</button></div>
      <strong>{weekLabel}</strong>
    </div>
    <div className="weekly-grid">
      {days.map((day) => {
        const key = localDate(day);
        const dayTasks = tasks.filter((task) => task.date === key).sort((a,b) => Number(a.done) - Number(b.done));
        const isToday = key === localDate(new Date());
        return <section className={isToday ? "weekly-day is-today" : "weekly-day"} key={key}>
          <header><span>{day.toLocaleDateString(undefined, { weekday: "short" })}</span><strong>{day.getDate()}</strong></header>
          <button type="button" className="weekly-add-day" onClick={() => setDate(key)}>+ Add task</button>
          <div className="weekly-day-tasks">
            {dayTasks.map((task) => <article className={task.done ? "weekly-task done" : "weekly-task"} key={task.id}>
              <label><input type="checkbox" checked={task.done} onChange={() => setTasks((current) => current.map((item) => item.id === task.id ? { ...item, done: !item.done } : item))}/><span>{task.title}</span></label>
              <small>{task.subject} · {task.priority}</small>
              <button type="button" aria-label={`Delete ${task.title}`} onClick={() => setTasks((current) => current.filter((item) => item.id !== task.id))}>×</button>
            </article>)}
            {dayTasks.length === 0 && <p className="weekly-empty">No tasks planned</p>}
          </div>
        </section>;
      })}
    </div>
    <p className="planner-note">Your weekly plan is saved in this browser. Tasks remain available when you return on this device.</p>
  </section>;
}

function localDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
