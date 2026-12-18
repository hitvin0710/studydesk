import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { dsaPracticeTopics } from "./data/dsaPracticeBank";
import { generateWeeklyStudyReport, getNextBestAction, updateStudyTask, listSubjects, listUnits, listTopics } from "./services/api";
import type { NextActionRecommendation, NextActionResponse } from "./services/api";

type FocusMode = "focus" | "short" | "long";
const durations: Record<FocusMode, number> = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };

type PlannerTask = { id: string; title: string; subject: string; date: string; startTime?: string; endTime?: string; done: boolean; priority: "Low" | "Medium" | "High" };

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
      const activityKey = "studydesk-focus-activity";
      let activity: Record<string, number> = {};
      try { activity = JSON.parse(localStorage.getItem(activityKey) ?? "{}") as Record<string, number>; } catch { activity = {}; }
      const activityDate = localDate(new Date());
      activity[activityDate] = (activity[activityDate] ?? 0) + customMinutes;
      localStorage.setItem(activityKey, JSON.stringify(activity));
      let sessions: { completedAt: string; durationMinutes: number }[] = [];
      try { sessions = JSON.parse(localStorage.getItem("studydesk-focus-sessions") ?? "[]") as typeof sessions; } catch { sessions = []; }
      sessions.push({ completedAt: new Date().toISOString(), durationMinutes: customMinutes });
      localStorage.setItem("studydesk-focus-sessions", JSON.stringify(sessions.slice(-500)));
      window.dispatchEvent(new Event("studydesk-focus-activity-updated"));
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



type NextAction = {
  kind: "task" | "dsa" | "revision" | "practice" | "plan";
  title: string;
  subject: string;
  reason: string;
  duration: number;
  taskId?: string;
  serverTaskId?: number;
  date?: string;
  priority?: string;
  topicId?: string | number;
  score: number;
  source: "local_planner" | "local_dsa" | "backend";
};

type NextBestActionProps = {
  onStartFocus: () => void;
  onOpenPlanner: () => void;
  onOpenDsa: () => void;
  onOpenSubject: (subjectCode: string) => void;
};

export function NextBestAction({ onStartFocus, onOpenPlanner, onOpenDsa, onOpenSubject }: NextBestActionProps) {
  const readTasks = (): PlannerTask[] => {
    try {
      const parsed = JSON.parse(localStorage.getItem("studydesk-planner-tasks") ?? "[]");
      return Array.isArray(parsed) ? parsed as PlannerTask[] : [];
    } catch { return []; }
  };
  const readCompletedDsa = (): string[] => {
    try {
      const parsed = JSON.parse(localStorage.getItem("studydesk-dsa-practice-completed") ?? "[]");
      return Array.isArray(parsed) ? parsed as string[] : [];
    } catch { return []; }
  };
  const [tasks, setTasks] = useState<PlannerTask[]>(readTasks);
  const [completedDsa, setCompletedDsa] = useState<string[]>(readCompletedDsa);
  const [now, setNow] = useState(() => new Date());
  const [backend, setBackend] = useState<NextActionResponse | null>(null);
  const [backendStatus, setBackendStatus] = useState<"loading" | "ready" | "offline">("loading");
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const refresh = () => {
      setTasks(readTasks());
      setCompletedDsa(readCompletedDsa());
    };
    const tick = () => setNow(new Date());
    const fetchBackend = async () => {
      try {
        const result = await getNextBestAction(controller.signal);
        if (!active) return;
        setBackend(result);
        setBackendStatus("ready");
      } catch {
        if (active) setBackendStatus("offline");
      }
    };
    refresh();
    fetchBackend();
    const timer = window.setInterval(() => { tick(); fetchBackend(); }, 5 * 60 * 1000);
    window.addEventListener("studydesk-planner-updated", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("studydesk-dsa-progress-updated", refresh);
    window.addEventListener("focus", fetchBackend);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("studydesk-planner-updated", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("studydesk-dsa-progress-updated", refresh);
      window.removeEventListener("focus", fetchBackend);
    };
  }, []);

  const recommendation = useMemo<NextAction>(() => {
    const today = localDate(now);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const pending = tasks.filter((task) => !task.done);
    const rankedLocal = pending.map((task) => {
      const due = new Date(`${task.date}T00:00:00`);
      const todayDate = new Date(`${today}T00:00:00`);
      const daysAway = Math.round((due.getTime() - todayDate.getTime()) / 86_400_000);
      const priorityScore = task.priority === "High" ? 30 : task.priority === "Medium" ? 18 : 8;
      const deadlineScore = daysAway < 0 ? 42 + Math.min(18, Math.abs(daysAway) * 3) : daysAway === 0 ? 28 : daysAway === 1 ? 17 : daysAway <= 3 ? 9 : 0;
      const start = task.startTime ? Number(task.startTime.slice(0,2)) * 60 + Number(task.startTime.slice(3,5)) : null;
      const end = task.endTime ? Number(task.endTime.slice(0,2)) * 60 + Number(task.endTime.slice(3,5)) : null;
      const scheduledScore = start !== null && end !== null && currentMinutes >= start && currentMinutes < end ? 16 : start !== null && daysAway === 0 && currentMinutes < start ? 7 : 0;
      const score = priorityScore + deadlineScore + scheduledScore;
      const reason = daysAway < 0
        ? `This task is overdue by ${Math.abs(daysAway)} day${Math.abs(daysAway) === 1 ? "" : "s"} and has ${task.priority.toLowerCase()} priority.`
        : daysAway === 0
          ? `It's due today and has ${task.priority.toLowerCase()} priority.`
          : daysAway === 1
            ? `It's due tomorrow and has ${task.priority.toLowerCase()} priority.`
            : `It's one of your ${task.priority.toLowerCase()}-priority pending tasks.`;
      const duration = start !== null && end !== null && end > start ? Math.max(15, end - start) : 30;
      return { kind: "task" as const, title: task.title, subject: task.subject, reason, duration, taskId: task.id, date: task.date, priority: task.priority, score, source: "local_planner" as const };
    }).sort((a,b) => b.score - a.score || (a.date ?? "").localeCompare(b.date ?? "") || a.title.localeCompare(b.title));
    const localTask = rankedLocal[0];

    const server: NextActionRecommendation | null = backend?.recommendation ?? null;
    const serverAction: NextAction | null = server ? {
      kind: server.kind,
      title: server.title,
      subject: server.subject,
      reason: server.reason,
      duration: server.duration_minutes,
      serverTaskId: server.task_id ?? undefined,
      date: server.due_date ?? undefined,
      priority: server.priority,
      topicId: server.topic_id ?? undefined,
      score: server.score,
      source: "backend",
    } : null;
    if (localTask && (!serverAction || localTask.score >= serverAction.score)) return localTask;
    if (serverAction) return serverAction;

    const topicRows = dsaPracticeTopics.map((topic) => {
      const solved = topic.questions.filter((question) => completedDsa.includes(question.id)).length;
      const total = topic.questions.length;
      return { topic, solved, total, rate: total ? solved / total : 0 };
    }).filter((row) => row.total > 0).sort((a,b) => a.rate - b.rate || a.topic.title.localeCompare(b.topic.title));
    const weakest = topicRows[0];
    if (weakest && weakest.rate < 0.8) {
      return {
        kind: "dsa", title: `Practise ${weakest.topic.title}`,
        subject: "CS F211 · Data Structures & Algorithms",
        reason: `This is your least-covered DSA practice area: ${weakest.solved} of ${weakest.total} problems solved (${Math.round(weakest.rate * 100)}%).`,
        duration: 35, topicId: weakest.topic.id, score: 20, source: "local_dsa",
      };
    }
    return {
      kind: "plan", title: "Plan your next study session", subject: "Study planning",
      reason: "There are no pending planner tasks or actionable backend signals. Add a concrete next step to keep momentum.",
      duration: 20, score: 0, source: "local_dsa",
    };
  }, [tasks, completedDsa, now, backend]);

  async function completeRecommendedTask() {
    setCompleting(true);
    try {
      if (recommendation.source === "backend" && recommendation.serverTaskId) {
        await updateStudyTask(recommendation.serverTaskId, "completed");
        const result = await getNextBestAction();
        setBackend(result);
      } else if (recommendation.taskId) {
        const updated = tasks.map((task) => task.id === recommendation.taskId ? { ...task, done: true } : task);
        localStorage.setItem("studydesk-planner-tasks", JSON.stringify(updated));
        setTasks(updated);
        window.dispatchEvent(new Event("studydesk-planner-updated"));
      }
    } catch {
      setBackendStatus("offline");
    } finally {
      setCompleting(false);
    }
  }

  const dateLabel = recommendation.date
    ? new Date(`${recommendation.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })
    : null;
  const kindLabel = recommendation.kind === "task" ? "PLANNER TASK"
    : recommendation.kind === "revision" ? "REVISION DUE"
    : recommendation.kind === "practice" ? "LOW ACCURACY TOPIC"
    : recommendation.kind === "dsa" ? "LOWEST-COVERAGE TOPIC" : "SUGGESTED NEXT STEP";

  return <section className="next-action-card" aria-labelledby="next-action-title">
    <div className="next-action-topline"><div><p className="simple-kicker">DECISION SUPPORT</p><h2 id="next-action-title">Next best action</h2></div><span className="next-action-live"><i /> {backendStatus === "ready" ? "BACKEND SIGNALS CONNECTED" : backendStatus === "loading" ? "SYNCING STUDY DATA" : "LOCAL RECOMMENDATIONS ACTIVE"}</span></div>
    <div className="next-action-main">
      <div className="next-action-copy">
        <span className="next-action-kind">{kindLabel}</span>
        <h3>{recommendation.title}</h3>
        <p className="next-action-subject">{recommendation.subject}{dateLabel ? ` · ${dateLabel}` : ""}</p>
        <p className="next-action-reason">{recommendation.reason}</p>
      </div>
      <div className="next-action-duration"><strong>{recommendation.duration}</strong><span>MINUTES</span><small>Suggested focus block</small></div>
    </div>
    {backend?.signals && <div className="next-action-signals"><span><strong>{backend.signals.pending_tasks}</strong> backend tasks</span><span><strong>{backend.signals.due_revisions}</strong> reviews due</span><span><strong>{backend.signals.topics_with_attempts}</strong> topics assessed</span>{backend.signals.recurring_mistakes[0] && <span><strong>{backend.signals.recurring_mistakes[0].occurrences}×</strong> {backend.signals.recurring_mistakes[0].tag}</span>}</div>}
    <div className="next-action-footer">
      <div className="next-action-actions">
        <button type="button" className="next-action-primary" onClick={onStartFocus}>Start focus session</button>
        {(recommendation.kind === "task") && <button type="button" disabled={completing} onClick={completeRecommendedTask}>{completing ? "Saving…" : "Mark complete"}</button>}
        {recommendation.kind === "dsa" ? <button type="button" onClick={onOpenDsa}>Open DSA practice</button>
          : recommendation.kind === "revision" || recommendation.kind === "practice" ? <button type="button" onClick={() => onOpenSubject(recommendation.subject)}>Open subject</button>
          : <button type="button" onClick={onOpenPlanner}>Open planner</button>}
      </div>
      <span className="next-action-disclaimer">{recommendation.source === "backend" ? "Based on saved academic records · You stay in control" : "Local planner and practice signals · You stay in control"}</span>
    </div>
  </section>;
}

export function ProductivityOverview({ onOpenPlanner, consistencyOnly = false, todayOnly = false, models = [] }: { onOpenPlanner?: () => void; consistencyOnly?: boolean; todayOnly?: boolean; models?: string[] }) {
  const readTasks = (): PlannerTask[] => {
    try { return JSON.parse(localStorage.getItem("studydesk-planner-tasks") ?? "[]") as PlannerTask[]; } catch { return []; }
  };
  const readActivity = (): Record<string, number> => {
    try { return JSON.parse(localStorage.getItem("studydesk-focus-activity") ?? "{}") as Record<string, number>; } catch { return {}; }
  };
  const [tasks,setTasks]=useState<PlannerTask[]>(readTasks);
  const [activity,setActivity]=useState<Record<string,number>>(readActivity);
  const [focusSessions,setFocusSessions]=useState<{completedAt:string;durationMinutes:number}[]>(()=>{try{return JSON.parse(localStorage.getItem("studydesk-focus-sessions")??"[]") as {completedAt:string;durationMinutes:number}[];}catch{return [];}});
  const [weeklyReport,setWeeklyReport]=useState(()=>localStorage.getItem("studydesk-weekly-ai-report")??"");
  const [reportBusy,setReportBusy]=useState(false);
  const [reportError,setReportError]=useState("");
  const [reportGeneratedAt,setReportGeneratedAt]=useState(()=>localStorage.getItem("studydesk-weekly-ai-report-date")??"");
  const [completionCounts,setCompletionCounts]=useState<{tasks:number;questions:number;topics:number|null}|null>(null);
  useEffect(()=>{
    let cancelled=false;
    const loadCounts=async()=>{
      const plannerTasks=readTasks();
      let completedQuestions=0;
      try {
        const parsed=JSON.parse(localStorage.getItem("studydesk-dsa-practice-completed")??"[]");
        completedQuestions=Array.isArray(parsed)?parsed.length:0;
      } catch { completedQuestions=0; }
      let completedTopics:number|null=0;
      try {
        const subjects=await listSubjects();
        const unitsBySubject=await Promise.all(subjects.map(subject=>listUnits(subject.id)));
        const units=unitsBySubject.flat();
        const topicsByUnit=await Promise.all(units.map(unit=>listTopics(unit.id)));
        completedTopics=topicsByUnit.flat().filter(topic=>topic.status==="completed").length;
      } catch { completedTopics=null; /* Backend topic status is unavailable while offline. */ }
      if(!cancelled)setCompletionCounts({tasks:plannerTasks.filter(task=>task.done).length,questions:completedQuestions,topics:completedTopics});
    };
    void loadCounts();
    const refreshCounts=()=>void loadCounts();
    window.addEventListener("studydesk-planner-updated",refreshCounts);
    window.addEventListener("studydesk-dsa-progress-updated",refreshCounts);
    window.addEventListener("storage",refreshCounts);
    return ()=>{cancelled=true;window.removeEventListener("studydesk-planner-updated",refreshCounts);window.removeEventListener("studydesk-dsa-progress-updated",refreshCounts);window.removeEventListener("storage",refreshCounts);};
  },[]);
  useEffect(()=>{
    const refresh=()=>{setTasks(readTasks());setActivity(readActivity());try{setFocusSessions(JSON.parse(localStorage.getItem("studydesk-focus-sessions")??"[]") as {completedAt:string;durationMinutes:number}[]);}catch{setFocusSessions([]);}};
    window.addEventListener("studydesk-planner-updated",refresh);
    window.addEventListener("studydesk-focus-activity-updated",refresh);
    window.addEventListener("storage",refresh);
    return ()=>{window.removeEventListener("studydesk-planner-updated",refresh);window.removeEventListener("studydesk-focus-activity-updated",refresh);window.removeEventListener("storage",refresh);};
  },[]);
  const today=localDate(new Date());
  const todayTasks=tasks.filter(task=>task.date===today).sort((a,b)=>(a.startTime??"").localeCompare(b.startTime??""));
  const focusMinutes=Number(localStorage.getItem("studydesk-focus-minutes")??0);
  const completedDates=[...new Set(tasks.filter(task=>task.done).map(task=>task.date))].sort();
  let streak=0;
  const cursor=new Date(); cursor.setHours(0,0,0,0);
  if(!completedDates.includes(localDate(cursor))) cursor.setDate(cursor.getDate()-1);
  while(completedDates.includes(localDate(cursor))){streak++;cursor.setDate(cursor.getDate()-1);}
  const weekStart=new Date();weekStart.setHours(0,0,0,0);weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7));
  const weekDates=Array.from({length:7},(_,i)=>{const d=new Date(weekStart);d.setDate(weekStart.getDate()+i);return localDate(d);});
  const weekTasks=tasks.filter(task=>weekDates.includes(task.date));
  const weekDone=weekTasks.filter(task=>task.done).length;
  const visibleTasks=todayTasks.slice(0,3);
  const reportModel=models.find(name=>!/(embed|nomic)/i.test(name)&&name.toLowerCase().startsWith("qwen3:8b"))??models.find(name=>!/(embed|nomic)/i.test(name))??"";
  async function createWeeklyReport(){
    if(!reportModel){setReportError("Start Ollama and install a local chat model to generate your report.");return;}
    setReportBusy(true);setReportError("");
    try{
      const now=new Date();const end=new Date(now);end.setHours(23,59,59,999);
      const start=new Date(now);start.setDate(start.getDate()-6);start.setHours(0,0,0,0);
      const previousStart=new Date(start);previousStart.setDate(previousStart.getDate()-7);
      const inRange=(date:string,from:Date,to:Date)=>{const value=new Date(date);return value>=from&&value<=to;};
      const recentSessions=focusSessions.filter(session=>inRange(session.completedAt,start,end));
      const previousSessions=focusSessions.filter(session=>inRange(session.completedAt,previousStart,new Date(start.getTime()-1)));
      const recentTasks=tasks.filter(task=>inRange(task.date,start,end));
      const daily=Array.from({length:7},(_,index)=>{const day=new Date(start);day.setDate(start.getDate()+index);const key=localDate(day);return {date:key,focus_minutes:activity[key]??0,completed_sessions:recentSessions.filter(session=>localDate(new Date(session.completedAt))===key).length,planned_tasks:recentTasks.filter(task=>task.date===key).length,completed_tasks:recentTasks.filter(task=>task.date===key&&task.done).length};});
      const hourBuckets:Record<string,number>={};
      for(const session of recentSessions){const hour=String(new Date(session.completedAt).getHours()).padStart(2,"0")+":00";hourBuckets[hour]=(hourBuckets[hour]??0)+session.durationMinutes;}
      const previousMinutes=previousSessions.reduce((sum,session)=>sum+session.durationMinutes,0);
      const recentMinutes=recentSessions.reduce((sum,session)=>sum+session.durationMinutes,0);
      const completedQuestions=(()=>{try{const value=JSON.parse(localStorage.getItem("studydesk-dsa-practice-completed")??"[]");return Array.isArray(value)?value.length:0;}catch{return 0;}})();
      const metrics={period:{from:localDate(start),to:localDate(end)},daily,focus_minutes_total:recentMinutes||daily.reduce((sum,day)=>sum+day.focus_minutes,0),focus_sessions:recentSessions.length,average_session_minutes:recentSessions.length?Math.round(recentMinutes/recentSessions.length):0,previous_7_day_focus_minutes:previousMinutes,focus_change_percent:previousMinutes?Math.round((recentMinutes-previousMinutes)/previousMinutes*100):null,focus_by_completion_hour:hourBuckets,planner_tasks_total:recentTasks.length,planner_tasks_completed:recentTasks.filter(task=>task.done).length,planner_completion_percent:recentTasks.length?Math.round(recentTasks.filter(task=>task.done).length/recentTasks.length*100):null,subjects_studied:[...new Set(recentTasks.map(task=>task.subject))],dsa_questions_completed_total:completedQuestions,streak_days:streak,tracked_days:daily.filter(day=>day.focus_minutes>0).length};
      const result=await generateWeeklyStudyReport({model:reportModel,metrics});
      setWeeklyReport(result.report);setReportGeneratedAt(result.generated_at);localStorage.setItem("studydesk-weekly-ai-report",result.report);localStorage.setItem("studydesk-weekly-ai-report-date",result.generated_at);
    }catch(error){setReportError(error instanceof Error?error.message:"Could not generate the weekly report.");}
    finally{setReportBusy(false);}
  }
  const heatmapDays=Array.from({length:84},(_,index)=>{
    const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()-(83-index));
    const key=localDate(date);const minutes=activity[key]??0;
    return {key,minutes,level:minutes===0?0:minutes<25?1:minutes<50?2:minutes<100?3:4};
  });
  return <section className="dashboard-productivity">
    {!todayOnly && <>
    <div className="dashboard-section-heading"><div><p className="simple-kicker">YOUR CONSISTENCY</p><h2>Study activity</h2></div><span>Last 12 weeks</span></div>
    {consistencyOnly && <div className="consistency-completion-grid">
      <article><span>TASKS COMPLETED</span><strong>{completionCounts?.tasks ?? "—"}</strong><small>Planner tasks marked done</small></article>
      <article><span>QUESTIONS SOLVED</span><strong>{completionCounts?.questions ?? "—"}</strong><small>DSA practice questions completed</small></article>
      <article><span>TOPICS COMPLETED</span><strong>{completionCounts?.topics ?? "—"}</strong><small>Topics marked complete in your syllabus</small></article>
    </div>}
    {consistencyOnly && <article className="weekly-ai-report-card">
      <div className="weekly-ai-report-heading"><div><p className="simple-kicker">AI STUDY COACH</p><h3>Your weekly study report</h3><p>Local AI reviews focus sessions, heatmap activity, planner follow-through and study timing.</p></div><button type="button" onClick={()=>void createWeeklyReport()} disabled={reportBusy||!reportModel}>{reportBusy?"Analysing…":"Generate weekly report"}</button></div>
      {!reportModel&&<p className="weekly-ai-report-hint">Start Ollama and select an installed chat model in AI Studio to enable reports.</p>}
      {reportError&&<p className="weekly-ai-report-error" role="alert">{reportError}</p>}
      {weeklyReport&&<div className="weekly-ai-report-output"><div className="weekly-ai-report-meta">Generated {reportGeneratedAt?new Date(reportGeneratedAt).toLocaleString():"just now"} · {reportModel} · Last 7 days</div><div className="weekly-ai-report-markdown">{weeklyReport}</div></div>}
    </article>}
    <article className="study-heatmap-card">
      <div><strong>Focus activity</strong><span>Daily focused minutes · darker means more time</span><small>{Object.values(activity).reduce((sum,value)=>sum+value,0)} tracked minutes</small></div>
      <div className="study-heatmap" role="img" aria-label="Study activity heatmap for the last 12 weeks">{heatmapDays.map(day=><span key={day.key} data-level={day.level} title={`${day.key}: ${day.minutes} focus minutes`}/>)}</div>
      <div className="study-heatmap-legend"><span>Less</span>{[0,1,2,3,4].map(level=><i key={level} data-level={level}/>) }<span>More</span></div>
    </article>
    </>}
    {!consistencyOnly && <>
    <div className="dashboard-section-heading"><div><p className="simple-kicker">KEEP YOUR DAY REALISTIC</p><h2>Today's plan</h2></div><button type="button" className="home-inline-link" onClick={onOpenPlanner}>Open planner →</button></div>
    <div className="dashboard-productivity-grid">
      <article className="agenda-card"><div className="agenda-card-heading"><strong>Next sessions</strong><span>{todayTasks.length} scheduled</span></div>
        {visibleTasks.length ? <div className="agenda-list">{visibleTasks.map(task=><div className={task.done?"agenda-item done":"agenda-item"} key={task.id}><span className="agenda-time">{task.startTime??"Any time"}</span><div><strong>{task.title}</strong><small>{task.subject} · {task.priority}</small></div><span className="agenda-status">{task.done?"DONE":"PLANNED"}</span></div>)}</div>:<p className="agenda-empty">No sessions planned yet. Add one small, specific study block to get started.</p>}
        {todayTasks.length>3 && <p className="agenda-more">+ {todayTasks.length-3} more sessions in your planner</p>}
      </article>
      <article className="productivity-stats-card">
        <div><span>STUDY STREAK</span><strong>{streak} <small>days</small></strong></div>
        <div><span>FOCUS TIME</span><strong>{Math.floor(focusMinutes/60)}h {focusMinutes%60}m</strong></div>
        <div><span>WEEKLY TASKS</span><strong>{weekDone}/{weekTasks.length}</strong><small>{weekTasks.length?Math.round(weekDone/weekTasks.length*100):0}% completed</small></div>
      </article>
    </div>
    </>}
  </section>;
}

export function NotesReaderToolbar() {
  const [fontSize,setFontSize]=useState(()=>Number(localStorage.getItem("studydesk-notes-font-size")??16));
  const [progress,setProgress]=useState(0);
  useEffect(()=>{
    const update=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;setProgress(max>0?Math.min(100,Math.round(window.scrollY/max*100)):0);};
    window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);update();
    return ()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
  },[]);
  function changeSize(value:number){setFontSize(value);localStorage.setItem("studydesk-notes-font-size",String(value));document.documentElement.style.setProperty("--notes-reader-font-size",`${value}px`);}
  useEffect(()=>{document.documentElement.style.setProperty("--notes-reader-font-size",`${fontSize}px`);},[fontSize]);
  return <div className="notes-reader-toolbar"><div><span>READING</span><div className="notes-reading-track"><i style={{width:`${progress}%`}}/></div><strong>{progress}%</strong></div><label>Text size <button type="button" onClick={()=>changeSize(Math.max(14,fontSize-1))} aria-label="Decrease text size">A−</button><strong>{fontSize}</strong><button type="button" onClick={()=>changeSize(Math.min(22,fontSize+1))} aria-label="Increase text size">A+</button></label></div>;
}

export function PlannedTasksTracker() {
  const readTasks = (): PlannerTask[] => {
    try { return JSON.parse(localStorage.getItem("studydesk-planner-tasks") ?? "[]") as PlannerTask[]; } catch { return []; }
  };
  const [tasks, setTasks] = useState<PlannerTask[]>(readTasks);
  useEffect(() => {
    const refresh = () => setTasks(readTasks());
    window.addEventListener("studydesk-planner-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("studydesk-planner-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const completed = tasks.filter((task) => task.done).length;
  const total = tasks.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const pendingHigh = tasks.filter((task) => !task.done && task.priority === "High").sort((a,b) => a.date.localeCompare(b.date) || (a.startTime ?? "").localeCompare(b.startTime ?? ""));
  return <section className="dashboard-planning-stack">
    <section className="planned-progress-card">
      <div className="planned-progress-copy"><p className="simple-kicker">YOUR PROGRESS</p><h2>Planned task completion</h2><p>{total ? `${completed} of ${total} planned tasks completed` : "Add sessions to your weekly planner to start tracking progress."}</p></div>
      <div className="planned-progress-meter" role="img" aria-label={`${percent}% of planned tasks completed`}>
        <div className="planned-progress-track"><span style={{ width: `${percent}%` }} /></div>
        <strong>{percent}%</strong>
      </div>
      <div className="planned-progress-counts"><span><strong>{total}</strong> Planned</span><span><strong>{completed}</strong> Completed</span><span><strong>{total-completed}</strong> Remaining</span></div>
    </section>
    <section className="pending-high-card">
      <div className="pending-high-heading"><div><p className="simple-kicker">PRIORITY QUEUE</p><h2>Pending high-priority plans</h2></div><strong>{pendingHigh.length} pending</strong></div>
      {pendingHigh.length ? <div className="pending-high-list">{pendingHigh.slice(0,5).map((task) => <article className="pending-high-item" key={task.id}>
        <div><strong>{task.title}</strong><span>{task.subject} · {new Date(`${task.date}T00:00:00`).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}{task.startTime ? ` · ${task.startTime}${task.endTime ? `–${task.endTime}` : ""}` : ""}</span></div>
        <span className="pending-high-badge">HIGH</span>
      </article>)}</div> : <p className="pending-high-empty">No pending high-priority plans. You're all caught up.</p>}
      {pendingHigh.length > 5 && <p className="pending-high-more">Showing the next 5 of {pendingHigh.length} pending high-priority plans.</p>}
    </section>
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
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [priority, setPriority] = useState<PlannerTask["priority"]>("Medium");
  const [dayStart, setDayStart] = useState("06:00");
  const [dayEnd, setDayEnd] = useState("22:00");
  const [slotMinutes, setSlotMinutes] = useState(60);

  useEffect(() => { localStorage.setItem("studydesk-planner-tasks", JSON.stringify(tasks)); window.dispatchEvent(new Event("studydesk-planner-updated")); }, [tasks]);
  const weekStart = useMemo(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + weekOffset * 7);
    return d;
  }, [weekOffset]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const d = new Date(weekStart); d.setDate(weekStart.getDate() + index); return d;
  }), [weekStart]);
  const weekEnd = days[6];
  const weekTasks = tasks.filter((task) => task.date >= localDate(weekStart) && task.date <= localDate(weekEnd));
  const completed = weekTasks.filter((task) => task.done).length;
  const weekLabel = `${weekStart.toLocaleDateString(undefined, { day: "numeric", month: "short" })} – ${weekEnd.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;
  const slots = useMemo(() => {
    const toMinutes = (value: string) => { const [h,m] = value.split(":").map(Number); return h * 60 + m; };
    const from = toMinutes(dayStart), to = toMinutes(dayEnd), result: number[] = [];
    for (let minute = from; minute < to; minute += slotMinutes) result.push(minute);
    return result;
  }, [dayStart, dayEnd, slotMinutes]);
  const timeLabel = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2,"0")}:${String(minute % 60).padStart(2,"0")}`;
  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || endTime <= startTime) return;
    setTasks((current) => [...current, { id: crypto.randomUUID(), title: title.trim(), subject, date, startTime, endTime, priority, done: false }]);
    setTitle("");
  }
  return <section className="study-tool-page weekly-planner">
    <div className="study-tool-heading"><div><p className="simple-kicker">PLAN YOUR WEEK</p><h2>Weekly study timetable</h2><p>A weekly matrix with editable session times. Add tasks to a day and time slot.</p></div><div className="focus-stats"><strong>{weekTasks.length}</strong><span>sessions this week</span><strong>{completed}/{weekTasks.length}</strong><span>completed</span></div></div>
    <form className="planner-add weekly-add-form" onSubmit={addTask}>
      <label>Task<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Revise asymptotic analysis" required /></label>
      <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{["General","CS F211","CS F212","CS F241","BITS F225"].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Day<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
      <label>Start<input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required /></label>
      <label>End<input type="time" min={startTime} value={endTime} onChange={(event) => setEndTime(event.target.value)} required /></label>
      <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as PlannerTask["priority"])}><option>Low</option><option>Medium</option><option>High</option></select></label>
      <button className="primary" type="submit" disabled={endTime <= startTime}>Add session</button>
    </form>
    <div className="weekly-toolbar">
      <div><button type="button" onClick={() => setWeekOffset((v) => v - 1)}>← Previous</button><button type="button" onClick={() => setWeekOffset(0)}>This week</button><button type="button" onClick={() => setWeekOffset((v) => v + 1)}>Next →</button></div><strong>{weekLabel}</strong>
    </div>
    <div className="timetable-settings">
      <span>VISIBLE HOURS</span><label>From <input type="time" value={dayStart} onChange={(e) => setDayStart(e.target.value)} /></label><label>To <input type="time" value={dayEnd} min={dayStart} onChange={(e) => setDayEnd(e.target.value)} /></label>
      <label>Row interval <select value={slotMinutes} onChange={(e) => setSlotMinutes(Number(e.target.value))}><option value={30}>30 minutes</option><option value={60}>1 hour</option><option value={90}>90 minutes</option><option value={120}>2 hours</option></select></label>
    </div>
    <div className="timetable-scroll"><table className="weekly-matrix"><thead><tr><th>TIME</th>{days.map((day) => <th key={localDate(day)}><span>{day.toLocaleDateString(undefined,{weekday:"short"}).toUpperCase()}</span><strong>{day.getDate()}</strong></th>)}</tr></thead>
      <tbody>{slots.map((minute) => <tr key={minute}><th className="matrix-time">{timeLabel(minute)}</th>{days.map((day) => {
        const key=localDate(day), slot=timeLabel(minute);
        const cellTasks=tasks.filter((task) => task.date===key && (task.startTime ?? "09:00") >= slot && (task.startTime ?? "09:00") < timeLabel(minute+slotMinutes));
        return <td key={key+slot}><div className="matrix-cell">{cellTasks.map((task) => <article className={task.done?"matrix-session done":"matrix-session"} key={task.id}><label><input type="checkbox" checked={task.done} onChange={() => setTasks((current)=>current.map((item)=>item.id===task.id?{...item,done:!item.done}:item))}/><strong>{task.title}</strong></label><small>{task.startTime ?? "09:00"}–{task.endTime ?? "10:00"} · {task.subject}</small><button type="button" aria-label={`Delete ${task.title}`} onClick={()=>setTasks((current)=>current.filter((item)=>item.id!==task.id))}>×</button></article>)}</div></td>;
      })}</tr>)}</tbody></table></div>
    <p className="planner-note">Change the visible hours and row interval to customise your timetable. Existing tasks created before timed sessions appear at 09:00–10:00. Your plan is saved in this browser.</p>
  </section>;
}

function localDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
