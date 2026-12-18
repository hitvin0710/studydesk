import { useEffect, useState } from "react";
import "./academic-engine.css";
import {
  analyzePyq, evaluateWrittenAnswer, generateExam, generateQuestions,
  getOllamaStatus, listDocuments, type DocumentSummary, type StudyQuestion,
  type Subject,
} from "./services/api";

type Props = { subjects: Subject[] };
type Mode = "generate" | "exam" | "pyq" | "evaluate";

export function AcademicEngineStudio({ subjects }: Props) {
  const [mode, setMode] = useState<Mode>("generate");
  const [subjectId, setSubjectId] = useState<number>(subjects[0]?.id ?? 0);
  const [model, setModel] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(8);
  const [difficulty, setDifficulty] = useState("mixed");
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<number>(0);
  const [answer, setAnswer] = useState("");
  const [documentId, setDocumentId] = useState<number>(0);
  const [topicNames, setTopicNames] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getOllamaStatus(), listDocuments()]).then(([status, docs]) => {
      if (!active) return;
      const installed = status.models.map((item) => item.name);
      setModels(installed);
      setModel(installed[0] ?? "");
      setDocuments(docs);
      setDocumentId(docs[0]?.id ?? 0);
    }).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load AI resources."));
    return () => { active = false; };
  }, []);

  const selected = questions.find((question) => question.id === selectedQuestion) ?? questions[0];
  async function run(action: () => Promise<void>) {
    setBusy(true); setError(""); setResult("");
    try { await action(); }
    catch (err) { setError(err instanceof Error ? err.message : "The request failed."); }
    finally { setBusy(false); }
  }

  return <section className="study-tool-page academic-engine">
    <div className="study-tool-heading"><div><p className="simple-kicker">STUDYDESK AI</p><h2>Academic engine</h2><p>Generate source-aware practice, build mock exams, analyse past papers and evaluate written answers.</p></div><span className="engine-local-status">{model ? "LOCAL MODEL READY" : "OLLAMA MODEL REQUIRED"}</span></div>
    <div className="engine-toolbar">
      <label>Subject<select value={subjectId} onChange={(event) => setSubjectId(Number(event.target.value))}>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} · {subject.name}</option>)}</select></label>
      <label>Local model<select value={model} onChange={(event) => setModel(event.target.value)}>{models.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
    </div>
    <nav className="engine-tabs" aria-label="Academic engine tools">
      {([{id:"generate",label:"Question generator"},{id:"exam",label:"Exam builder"},{id:"pyq",label:"PYQ analysis"},{id:"evaluate",label:"Written evaluation"}] as const).map((tab) => <button key={tab.id} className={mode === tab.id ? "active" : ""} onClick={() => { setMode(tab.id); setResult(""); setError(""); }}>{tab.label}</button>)}
    </nav>
    {mode === "generate" && <div className="engine-panel">
      <h3>Source-grounded question generation</h3><p>Questions are generated from indexed subject documents where available. Index your PDFs in the Resources area first for grounded output.</p>
      <label>Topic<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Functional dependencies and normalization" /></label>
      <div className="engine-fields"><label>Question count<select value={count} onChange={(event) => setCount(Number(event.target.value))}>{[5,8,10,15,20].map((n) => <option key={n} value={n}>{n}</option>)}</select></label><label>Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="mixed">Adaptive / mixed</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label></div>
      <button className="primary" disabled={busy || !model || !topic.trim()} onClick={() => void run(async () => { const generated = await generateQuestions({subject_id:subjectId || undefined,topic,question_type:"mixed",difficulty,count,marks:5,mode:"practice",model}); setQuestions(generated); setSelectedQuestion(generated[0]?.id ?? 0); setResult(generated.length ? `Generated ${generated.length} questions. Source references are shown on each question when retrieval found supporting pages.` : "No questions were generated."); })}>{busy ? "Generating…" : "Generate questions"}</button>
      {questions.length > 0 && <div className="engine-results"><h4>Generated set · {questions.length} questions</h4>{questions.map((question,index) => <article className="engine-question" key={question.id}><div><b>{index+1}. {question.prompt}</b><span>{question.difficulty} · {question.marks} marks · {question.question_type}</span></div>{question.options?.map((option) => <p key={option.label}>{option.label}. {option.text}</p>)}<small>{question.source_refs?.length ? question.source_refs.map((source) => `${source.document_name}, p.${source.page_number}`).join(" · ") : "No source page attached — verify against your course material."}</small></article>)}</div>}
    </div>}
    {mode === "exam" && <div className="engine-panel"><h3>Subject mock exam builder</h3><p>Assemble a subject-specific paper from your stored question bank, with configurable length and difficulty.</p><div className="engine-fields"><label>Questions<select value={count} onChange={(event) => setCount(Number(event.target.value))}>{[5,10,15,20,30].map((n) => <option key={n} value={n}>{n}</option>)}</select></label><label>Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="mixed">Mixed</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label></div><button className="primary" disabled={busy} onClick={() => void run(async () => { const paper = await generateExam({subject_id:subjectId || undefined,question_count:count,total_marks:count*5,difficulty}); setQuestions(paper.questions); setSelectedQuestion(paper.questions[0]?.id ?? 0); setResult(`${paper.title} · ${paper.questions.length} questions · ${paper.total_marks} marks`); })}>{busy ? "Building…" : "Build mock exam"}</button>{questions.length > 0 && <div className="engine-results"><h4>{result}</h4>{questions.map((question,index)=><article className="engine-question" key={question.id}><b>Q{index+1}. {question.prompt}</b><span>{question.marks} marks · {question.difficulty}</span></article>)}</div>}</div>}
    {mode === "pyq" && <div className="engine-panel"><h3>Past-paper analysis</h3><p>Analyse an uploaded and indexed PYQ PDF for topic frequency and page-level mentions. This first pass is keyword/page-frequency analysis, not statistical prediction.</p><label>Past-paper document<select value={documentId} onChange={(event) => setDocumentId(Number(event.target.value))}>{documents.map((doc)=><option key={doc.id} value={doc.id}>{doc.original_filename}</option>)}</select></label><label>Topics to analyse<input value={topicNames} onChange={(event) => setTopicNames(event.target.value)} placeholder="Propositional logic, Predicate logic, Hoare logic" /></label><button className="primary" disabled={busy || !documentId || !topicNames.trim()} onClick={() => void run(async () => { const analysis = await analyzePyq({document_id:documentId,subject_id:subjectId || undefined,topic_names:topicNames.split(",").map((item)=>item.trim()).filter(Boolean)}); setResult(JSON.stringify(analysis,null,2)); })}>{busy ? "Analysing…" : "Analyse past paper"}</button></div>}
    {mode === "evaluate" && <div className="engine-panel"><h3>Written-answer evaluation</h3><p>Choose a stored question and submit a typed response for rubric-based local-model evaluation.</p><label>Question<select value={selectedQuestion} onChange={(event)=>setSelectedQuestion(Number(event.target.value))}><option value={0}>Choose a generated/stored question</option>{questions.map((question)=><option key={question.id} value={question.id}>{question.prompt.slice(0,110)}</option>)}</select></label>{selected && <div className="engine-question"><b>{selected.prompt}</b><span>{selected.marks} marks · {selected.difficulty}</span></div>}<label>Your answer<textarea rows={7} value={answer} onChange={(event)=>setAnswer(event.target.value)} placeholder="Write your answer here…" /></label><button className="primary" disabled={busy || !model || !selected || !answer.trim()} onClick={() => void run(async () => { const evaluation = await evaluateWrittenAnswer({question_id:selected.id,answer,model}); setResult(`Score: ${evaluation.score}/${evaluation.max_score}\n\n${evaluation.feedback ?? "No feedback returned."}\n\nMistake tags: ${evaluation.mistake_tags.join(", ") || "None"}`); })}>{busy ? "Evaluating…" : "Evaluate answer"}</button></div>}
    {error && <p className="simple-error" role="alert">{error}</p>}
    {result && <pre className="engine-output">{result}</pre>}
    <p className="engine-footnote">Local-first: requests use your configured Ollama instance and StudyDesk's local database. AI feedback should be treated as study guidance, not an official grade.</p>
  </section>;
}
