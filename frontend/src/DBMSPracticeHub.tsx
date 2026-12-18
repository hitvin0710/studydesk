import { useCallback, useEffect, useMemo, useState } from "react";

type Attempt = { id:number; activity_type:string; topic:string; title:string; score:number; max_score:number; created_at:string };
type Analytics = { total_attempts:number; overall_accuracy:number; topics:{topic:string;attempts:number;accuracy_percent:number;status:string;last_activity:string}[]; recent_attempts:Attempt[]; recommendations:string[] };
const API = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

const examQuestions = [
 {id:"q1",topic:"Relational Model",prompt:"Which statement about a candidate key is correct?",options:["It may contain redundant attributes","It is a minimal superkey","It must be a single attribute","It can contain NULL values"],answer:1,why:"A candidate key is a minimal superkey: removing any attribute makes it cease to uniquely identify tuples."},
 {id:"q2",topic:"Relational Model",prompt:"Which constraint prevents a foreign key from referring to a non-existent row?",options:["Domain constraint","Entity integrity","Referential integrity","Functional dependency"],answer:2,why:"Referential integrity requires each non-NULL foreign-key value to match a referenced key."},
 {id:"q3",topic:"Relational Algebra",prompt:"Which relational algebra operator expresses a 'for every' requirement?",options:["Selection","Division","Union","Rename"],answer:1,why:"Division returns entities related to every value in the divisor relation."},
 {id:"q4",topic:"SQL",prompt:"Which clause filters groups after aggregation?",options:["WHERE","ORDER BY","HAVING","DISTINCT"],answer:2,why:"WHERE filters rows before grouping; HAVING filters groups after aggregation."},
 {id:"q5",topic:"Normalization",prompt:"A relation is in 2NF when it is in 1NF and has no:",options:["Transitive dependencies","Partial dependency of a non-prime attribute on a candidate key","Foreign keys","Multivalued attributes"],answer:1,why:"2NF removes partial dependencies of non-prime attributes on proper subsets of candidate keys."},
 {id:"q6",topic:"Normalization",prompt:"For every non-trivial FD X → A in BCNF, which condition must hold?",options:["A is prime","X is a superkey","X is a foreign key","A is a candidate key"],answer:1,why:"BCNF requires every determinant of a non-trivial functional dependency to be a superkey."},
 {id:"q7",topic:"Indexing",prompt:"A B+ tree is particularly useful because:",options:["All records are stored only in internal nodes","Leaf nodes are linked for efficient range scans","It never needs rebalancing","It supports only equality searches"],answer:1,why:"Linked leaves allow efficient sequential and range access while the tree remains balanced."},
 {id:"q8",topic:"Transactions",prompt:"A schedule is conflict-serializable if its precedence graph is:",options:["Complete","A tree","Acyclic","Connected"],answer:2,why:"A schedule is conflict-serializable exactly when its precedence graph contains no directed cycle."},
 {id:"q9",topic:"Transactions",prompt:"Which ACID property ensures committed changes survive a crash?",options:["Atomicity","Consistency","Isolation","Durability"],answer:3,why:"Durability ensures committed transaction effects persist despite failures."},
 {id:"q10",topic:"Recovery",prompt:"In write-ahead logging, what must happen before a modified data page is written to disk?",options:["The corresponding log record must be durable","All transactions must commit","The database must be shut down","The checkpoint must be deleted"],answer:0,why:"WAL requires the log record describing an update to reach stable storage before the updated page."},
];

const labTopics = [
 {id:"fd",title:"FD closure & candidate keys",tag:"Functional dependencies"},
 {id:"normal",title:"Normalization coach",tag:"1NF → 2NF → 3NF → BCNF"},
 {id:"transactions",title:"Serializability lab",tag:"Precedence graphs"},
 {id:"er",title:"ER modelling studio",tag:"Entities & relationships"},
];

function parseFDs(raw:string) {
 return raw.split(",").map((part)=>part.trim()).filter(Boolean).map((part)=>{
  const [left,right]=part.split(/->|→/).map((value)=>value?.trim().toUpperCase());
  return {left:(left??"").replace(/[^A-Z0-9]/g,"").split(""),right:(right??"").replace(/[^A-Z0-9]/g,"").split("")};
 }).filter((fd)=>fd.left.length&&fd.right.length);
}
function closureOf(seed:string,fds:{left:string[];right:string[]}[]) {
 const result=new Set(seed.toUpperCase().replace(/[^A-Z0-9]/g,"").split(""));
 let changed=true;
 while(changed){changed=false;for(const fd of fds)if(fd.left.every((item)=>result.has(item)))for(const item of fd.right)if(!result.has(item)){result.add(item);changed=true;}}
 return [...result].sort().join("");
}
function candidateKeys(attributes:string,fds:{left:string[];right:string[]}[]) {
 const attrs=[...new Set(attributes.toUpperCase().replace(/[^A-Z0-9]/g,"").split(""))].sort();
 if(!attrs.length||attrs.length>10)return [];
 const rhs=new Set(fds.flatMap((fd)=>fd.right));
 const required=attrs.filter((item)=>!rhs.has(item));
 const keys:string[]=[];
 for(let size=required.length;size<=attrs.length;size++){
  const combinations=(start:number,current:string[])=>{
   if(current.length===size){if(required.every((item)=>current.includes(item))&&closureOf(current.join(""),fds)===attrs.join("")&&!keys.some((key)=>[...key].every((item)=>current.includes(item))))keys.push(current.join(""));return;}
   for(let i=start;i<attrs.length;i++)combinations(i+1,[...current,attrs[i]]);
  };
  combinations(0,[]);
 }
 return keys;
}

export function DBMSPracticeHub({model}:{model:string}) {
 const [lab,setLab]=useState("fd");
 const [attributes,setAttributes]=useState("ABCD");
 const [dependencies,setDependencies]=useState("A->B, B->C, C->D");
 const [seed,setSeed]=useState("A");
 const [normalAnswer,setNormalAnswer]=useState("2NF");
 const [schedule,setSchedule]=useState("T1:R(A), T2:W(A), T1:W(B), T2:R(B)");
 const [examStarted,setExamStarted]=useState(false);
 const [duration,setDuration]=useState(30);
 const [secondsLeft,setSecondsLeft]=useState(1800);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [submitted,setSubmitted]=useState(false);
 const [saving,setSaving]=useState(false);
 const [notice,setNotice]=useState("");
 const [analytics,setAnalytics]=useState<Analytics|null>(null);
 const fds=useMemo(()=>parseFDs(dependencies),[dependencies]);
 const closure=useMemo(()=>closureOf(seed,fds),[seed,fds]);
 const keys=useMemo(()=>candidateKeys(attributes,fds),[attributes,fds]);
 const normalizedSchedule=schedule.toUpperCase().replace(/\s/g,"");
 const scheduleOps=normalizedSchedule.match(/T[12]:[RW]\([A-Z0-9]+\)/g)??[];
 const conflicts:string[]=[];
 for(let i=0;i<scheduleOps.length;i++)for(let j=i+1;j<scheduleOps.length;j++){
  const a=scheduleOps[i].match(/(T[12]):([RW])\(([A-Z0-9]+)\)/)!;
  const b=scheduleOps[j].match(/(T[12]):([RW])\(([A-Z0-9]+)\)/)!;
  if(a[1]!==b[1]&&a[3]===b[3]&&(a[2]==="W"||b[2]==="W"))conflicts.push(a[1]+" → "+b[1]);
 }
 const edges=[...new Set(conflicts)];
 const hasCycle=edges.some((edge)=>edges.some((other)=>edge.split(" → ")[1]===other.split(" → ")[0]));
 const score=examQuestions.reduce((sum,q)=>sum+(answers[q.id]===q.answer?1:0),0);
 const minutes=Math.floor(secondsLeft/60),seconds=secondsLeft%60;

 const refreshAnalytics=useCallback(async()=>{
  try{const response=await fetch(API+"/api/v1/dbms-arena/analytics");if(!response.ok)throw new Error("Could not load DBMS analytics");setAnalytics(await response.json());}
  catch(error){setNotice(error instanceof Error?error.message:"Analytics unavailable.");}
 },[]);
 useEffect(()=>{void refreshAnalytics();},[refreshAnalytics]);
 useEffect(()=>{
  if(!examStarted||submitted)return;
  const timer=window.setInterval(()=>setSecondsLeft((value)=>{if(value<=1){window.clearInterval(timer);return 0;}return value-1;}),1000);
  return ()=>window.clearInterval(timer);
 },[examStarted,submitted]);
 async function saveAttempt(type:"lab"|"exam",topic:string,title:string,marks:number,max:number,details:Record<string,unknown>={}){
  const response=await fetch(API+"/api/v1/dbms-arena/attempts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({activity_type:type,topic,title,score:marks,max_score:max,details})});
  if(!response.ok){const data=await response.json().catch(()=>null);throw new Error(data?.detail??"Could not save attempt.");}
 }
 async function finishExam(){
  if(submitted||saving)return;
  setSaving(true);setNotice("");
  try{
   await saveAttempt("exam","Mixed DBMS fundamentals","Timed DBMS mock exam",score,examQuestions.length,{duration_minutes:duration,answers,question_count:examQuestions.length});
   setSubmitted(true);setExamStarted(false);await refreshAnalytics();
  }catch(error){setNotice(error instanceof Error?error.message:"Could not submit exam.");}
  finally{setSaving(false);}
 }
 async function recordLab(){
  setSaving(true);setNotice("");
  try{
   const topic=lab==="fd"?"Functional Dependencies":lab==="normal"?"Normalization":lab==="transactions"?"Transactions":"ER Modelling";
   const title=labTopics.find((item)=>item.id===lab)?.title??"DBMS lab";
   const valid=lab==="fd"?closure===attributes.toUpperCase().replace(/[^A-Z0-9]/g,"").split("").sort().join(""):lab==="transactions"?!hasCycle:lab==="normal"?normalAnswer==="1NF":true;
   await saveAttempt("lab",topic,title,valid?1:0,1,{attributes,dependencies,seed,closure,candidate_keys:keys,schedule,normal_answer:normalAnswer});
   setNotice(valid?"Lab attempt recorded.":"Attempt recorded — review the concept and try again.");
   await refreshAnalytics();
  }catch(error){setNotice(error instanceof Error?error.message:"Could not save lab.");}
  finally{setSaving(false);}
 }
 function startExam(){setAnswers({});setSubmitted(false);setNotice("");setDuration(duration);setSecondsLeft(duration*60);setExamStarted(true);}
 return <div className="simple-section dbms-hub">
  <div className="dbms-hub-hero"><div><p className="simple-kicker">CS F212 · ACTIVE LEARNING</p><h2>DBMS Learning Studio</h2><p>Interactive concept labs, timed exam practice and a progress dashboard backed by your saved attempts.</p></div><div className="dbms-hub-stat"><strong>{analytics?.total_attempts??0}</strong><span>saved attempts</span><small>{model ? "Local AI · "+model : "Local AI not detected"}</small></div></div>
  <nav className="dbms-hub-tabs" aria-label="DBMS learning tools">
   <button className={lab==="fd"||lab==="normal"||lab==="transactions"||lab==="er"?"active":""} onClick={()=>{setLab("fd");}}>Visual Labs</button>
   <button className=" " onClick={()=>setLab("exam")}>Exam Simulator</button>
   <button className=" " onClick={()=>setLab("analytics")}>Analytics</button>
  </nav>
  {lab==="fd"||lab==="normal"||lab==="transactions"||lab==="er"?<>
   <div className="dbms-lab-selector">{labTopics.map((item)=><button key={item.id} className={lab===item.id?"active":""} onClick={()=>setLab(item.id)}><strong>{item.title}</strong><small>{item.tag}</small></button>)}</div>
   {lab==="fd"&&<section className="dbms-lab-panel"><div className="dbms-lab-heading"><div><p className="simple-kicker">LAB 01 · FUNCTIONAL DEPENDENCIES</p><h3>Compute attribute closure</h3><p>Enter a relation's attributes and functional dependencies. StudyDesk applies Armstrong-style inference to compute X⁺ and candidate keys.</p></div><span>Interactive</span></div><div className="dbms-lab-inputs"><label>Relation attributes<input value={attributes} onChange={e=>setAttributes(e.target.value.toUpperCase())}/></label><label>Functional dependencies<input value={dependencies} onChange={e=>setDependencies(e.target.value)}/><small>Format: A-&gt;B, BC-&gt;D</small></label><label>Closure of<input value={seed} onChange={e=>setSeed(e.target.value.toUpperCase())}/></label></div><div className="dbms-lab-output"><div><small>ATTRIBUTE CLOSURE · {seed.toUpperCase()}⁺</small><strong>{closure||"—"}</strong></div><div><small>CANDIDATE KEYS</small><strong>{keys.length?keys.join("  ·  "):"No key found (check attributes / FDs)"}</strong></div></div><button className="dbms-primary-action" onClick={()=>void recordLab()} disabled={saving||!keys.length}>{saving?"Saving…":"Save lab attempt"}</button></section>}
   {lab==="normal"&&<section className="dbms-lab-panel"><div className="dbms-lab-heading"><div><p className="simple-kicker">LAB 02 · NORMALIZATION</p><h3>Find the highest normal form</h3><p>Relation R(Student, Course, Instructor) has FDs (Student, Course) → Instructor and Course → Instructor. Assume all attributes are atomic. What is the highest normal form?</p></div><span>Guided question</span></div><div className="dbms-normal-options">{["1NF","2NF","3NF","BCNF"].map(value=><button key={value} className={normalAnswer===value?"active":""} onClick={()=>setNormalAnswer(value)}>{value}</button>)}</div><div className="dbms-lab-explanation"><strong>Hint</strong><p>Candidate key is (Student, Course). Instructor depends on Course, a proper subset of the key, so a partial dependency exists.</p><strong>Reason it through</strong><p>The relation is in 1NF, but violates 2NF. Choose 1NF to identify the highest normal form.</p></div><button className="dbms-primary-action" onClick={()=>void recordLab()} disabled={saving}>{saving?"Saving…":"Record my answer"}</button></section>}
   {lab==="transactions"&&<section className="dbms-lab-panel"><div className="dbms-lab-heading"><div><p className="simple-kicker">LAB 03 · TRANSACTIONS</p><h3>Conflict serializability</h3><p>Enter operations in schedule order. Conflicting operations on the same item create directed edges between transactions.</p></div><span>Precedence graph</span></div><label className="dbms-schedule-input">Schedule<input value={schedule} onChange={e=>setSchedule(e.target.value)}/><small>Example: T1:R(A), T2:W(A), T1:W(B), T2:R(B)</small></label><div className="dbms-lab-output"><div><small>PRECEDENCE EDGES</small><strong>{edges.length?edges.join(" · "):"No conflicting edges"}</strong></div><div><small>RESULT</small><strong>{hasCycle?"Cycle detected · Not conflict-serializable":"Acyclic · Conflict-serializable"}</strong></div></div><button className="dbms-primary-action" onClick={()=>void recordLab()} disabled={saving}>{saving?"Saving…":"Save lab attempt"}</button></section>}
   {lab==="er"&&<section className="dbms-lab-panel"><div className="dbms-lab-heading"><div><p className="simple-kicker">LAB 04 · ER MODELLING</p><h3>University enrolment model</h3><p>Explore a standard many-to-many relationship and its relational mapping.</p></div><span>Model walkthrough</span></div><div className="dbms-er-diagram"><div><b>STUDENT</b><span>PK student_id</span><span>name</span><span>email</span></div><strong>1 ─── N</strong><div><b>ENROLMENT</b><span>PK, FK student_id</span><span>PK, FK course_id</span><span>semester · grade</span></div><strong>N ─── 1</strong><div><b>COURSE</b><span>PK course_id</span><span>title</span><span>credits</span></div></div><div className="dbms-lab-explanation"><strong>Why an associative entity?</strong><p>A student can take many courses and a course can have many students. ENROLMENT resolves the M:N relationship and stores relationship attributes such as semester and grade.</p></div><button className="dbms-primary-action" onClick={()=>void recordLab()} disabled={saving}>{saving?"Saving…":"Mark model reviewed"}</button></section>}
  </>:null}
  {lab==="exam"&&<section className="dbms-exam-panel"><div className="dbms-lab-heading"><div><p className="simple-kicker">TIMED ASSESSMENT · 10 QUESTIONS</p><h3>DBMS comprehensive practice</h3><p>Questions span relational theory, SQL, normalization, indexing, transactions and recovery. Your score and topic are saved for analytics.</p></div><span>{examStarted?String(minutes).padStart(2,"0")+":"+String(seconds).padStart(2,"0"):"Mock exam"}</span></div>
   {!examStarted&&!submitted&&<div className="dbms-exam-start"><label>Time limit<select value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={45}>45 minutes</option></select></label><button className="dbms-primary-action" onClick={startExam}>Start exam</button></div>}
   {examStarted&&<><div className="dbms-exam-progress"><span>{Object.keys(answers).length} / {examQuestions.length} answered · {secondsLeft===0?"Time expired — submit to record your score":""}</span><div><i style={{width:(Object.keys(answers).length/examQuestions.length*100)+"%"}}/></div></div><div className="dbms-exam-questions">{examQuestions.map((q,index)=><article key={q.id} className="dbms-exam-question"><div><span>QUESTION {index+1}</span><small>{q.topic}</small></div><h4>{q.prompt}</h4><div className="dbms-exam-options">{q.options.map((option,i)=><label key={option} className={answers[q.id]===i?"selected":""}><input type="radio" name={q.id} checked={answers[q.id]===i} onChange={()=>setAnswers(value=>({...value,[q.id]:i}))}/>{option}</label>)}</div></article>)}</div><button className="dbms-primary-action" onClick={()=>void finishExam()} disabled={saving}>{saving?"Submitting…":"Submit exam"}</button></>}
   {submitted&&<div className="dbms-exam-result"><p className="simple-kicker">EXAM SUBMITTED</p><strong>{score} / {examQuestions.length}</strong><span>{Math.round(score/examQuestions.length*100)}% accuracy · saved to DBMS analytics</span><div>{examQuestions.map((q,index)=><article key={q.id}><b>{index+1}. {q.topic}</b><span>{answers[q.id]===q.answer?"Correct":"Incorrect"} · {q.why}</span></article>)}</div><button className="dbms-primary-action" onClick={startExam}>Retake mock exam</button></div>}
  </section>}
  {lab==="analytics"&&<section className="dbms-analytics-panel"><div className="dbms-analytics-top"><div><p className="simple-kicker">YOUR PERFORMANCE</p><h3>DBMS progress</h3><p>Calculated from saved lab, exam and coding submissions on this device's StudyDesk backend.</p></div><button onClick={()=>void refreshAnalytics()}>Refresh</button></div><div className="dbms-analytics-cards"><div><small>OVERALL ACCURACY</small><strong>{analytics?.overall_accuracy??0}%</strong></div><div><small>RECORDED ATTEMPTS</small><strong>{analytics?.total_attempts??0}</strong></div><div><small>TOPICS PRACTISED</small><strong>{analytics?.topics.length??0}</strong></div></div>{analytics?.topics.length?<><h4>Topic mastery</h4><div className="dbms-topic-mastery">{analytics.topics.map(item=><div key={item.topic}><div><strong>{item.topic}</strong><span>{item.accuracy_percent}% · {item.attempts} attempts</span></div><div><i style={{width:item.accuracy_percent+"%"}}/></div></div>)}</div><h4>Next revision targets</h4><ul className="dbms-recommendations">{analytics.recommendations.length?analytics.recommendations.map(item=><li key={item}>{item}</li>):<li>Keep practising across different DBMS topics to build a reliable mastery picture.</li>}</ul><h4>Recent activity</h4><div className="dbms-recent-attempts">{analytics.recent_attempts.map(item=><div key={item.id}><span>{item.title}<small>{item.topic} · {item.activity_type}</small></span><b>{item.score}/{item.max_score}</b></div>)}</div></>:<p className="simple-empty">No DBMS attempts recorded yet. Complete a lab, mock exam or Coding Arena review to start your progress history.</p>}</section>}
  {notice&&<p className="dbms-hub-notice" role="status">{notice}</p>}
 </div>;
}
