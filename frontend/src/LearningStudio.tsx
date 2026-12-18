import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  analyzePyq, chatWithTutor, createNote, createRevisionItem, createStudyTask, evaluateWrittenAnswer, generateAiNotes,
  generateFormulaSheet, generateQuestions, generateVivaTurn, getConceptGraph, getMasteryAnalytics,
  getMistakeAnalytics, getRecommendedQuestions,
  indexDocument, listDocuments, listDueRevisions, listNotes, listStudyTasks, listUnits, listTopics, reviewRevisionItem, submitQuestionAttempt, updateStudyTask, uploadDocument,
  type ConceptGraph, type DocumentSummary, type GeneratedNotes, type QuestionAttempt, type RevisionItem, type StudyNote, type StudyQuestion, type StudyTask, type Subject, type Topic,
} from "./services/api";

type Workspace = "study" | "notes" | "questions" | "exams" | "planner" | "progress" | "formula";
type Props = { models: string[]; documents: DocumentSummary[]; subjects: Subject[]; topics: Topic[]; onDocumentsChange?: (documents: DocumentSummary[]) => void; embeddedWorkspace?: Workspace; subjectId?: number };

function LearningStudio({ models, documents, subjects, onDocumentsChange, embeddedWorkspace, subjectId: initialSubjectId }: Props) {
  const chatModels = models.filter((name) => !/embed|nomic/i.test(name));
  const preferredModel = chatModels.find((name) => name.toLowerCase().startsWith("qwen3:8b")) ?? chatModels[0] ?? "";
  const [model, setModel] = useState(preferredModel);
  const [topic, setTopic] = useState("");
  const [subjectId, setSubjectId] = useState(initialSubjectId ? String(initialSubjectId) : subjects[0] ? String(subjects[0].id) : "");
  const [subjectTopics, setSubjectTopics] = useState<Topic[]>([]);
  const [topicId, setTopicId] = useState("");
  const [questionType, setQuestionType] = useState("mcq");
  const [difficulty, setDifficulty] = useState("medium");
  const [mode, setMode] = useState("source_grounded");
  const [count, setCount] = useState("3");
  const [marks, setMarks] = useState("2");
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [attempts, setAttempts] = useState<Record<number, QuestionAttempt>>({});
  const [tutorQuery, setTutorQuery] = useState("");
  const [tutorAnswer, setTutorAnswer] = useState("");
  const [tutorCitations, setTutorCitations] = useState<{ document_name: string; page_number: number; excerpt: string }[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskMinutes, setTaskMinutes] = useState("30");
  const [taskDue, setTaskDue] = useState("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [examDifficulty, setExamDifficulty] = useState("");
  const [paperCount, setPaperCount] = useState("5");
  const [paperMarks, setPaperMarks] = useState("20");
  const [paper, setPaper] = useState<StudyQuestion[]>([]);
  const [formula, setFormula] = useState("");
  const [formulaResult, setFormulaResult] = useState("");
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace>(embeddedWorkspace ?? "study");
  const [noteDocumentIds, setNoteDocumentIds] = useState<number[]>([]);
  const [notesStyle, setNotesStyle] = useState<"concise" | "detailed" | "exam_focused">("detailed");
  const [notesInstructions, setNotesInstructions] = useState("");
  const [generatedNotes, setGeneratedNotes] = useState<GeneratedNotes | null>(null);
  const [viva, setViva] = useState("");
  const [pyqDocument, setPyqDocument] = useState("");
  const [pyqTopics, setPyqTopics] = useState("");
  const [pyqResult, setPyqResult] = useState<{ topic: string; keyword_occurrences: number; pages_mentioned: number[] }[]>([]);
  const [mastery, setMastery] = useState<{ topic_id: number; attempts: number; accuracy_percent: number }[]>([]);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [revisionTopicId, setRevisionTopicId] = useState("");
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [graph, setGraph] = useState<ConceptGraph>({ nodes: [], edges: [] });
  const [mistakes, setMistakes] = useState<{ tag: string; occurrences: number; question_ids: number[] }[]>([]);
  const [recommendations, setRecommendations] = useState<StudyQuestion[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [indexedChunks, setIndexedChunks] = useState<Record<number, number>>({});
  const [indexingDocumentId, setIndexingDocumentId] = useState<number | null>(null);

  useEffect(() => {
    setModel((current) => chatModels.includes(current) ? current : preferredModel);
  }, [models, preferredModel]);

  useEffect(() => { if (embeddedWorkspace) setActiveWorkspace(embeddedWorkspace); }, [embeddedWorkspace]);
  useEffect(() => { if (initialSubjectId) setSubjectId(String(initialSubjectId)); }, [initialSubjectId]);

  const activeSubject = subjects.find((subject) => String(subject.id) === subjectId);
  const subjectDocuments = documents.filter((document) => document.subject_id === Number(subjectId));
  const subjectTopicsById = new Map(subjectTopics.map((item) => [item.id, item.title]));

  useEffect(() => {
    if (!subjectId && subjects.length) setSubjectId(String(subjects[0].id));
  }, [subjects, subjectId]);

  useEffect(() => {
    if (!subjectId) {
      setSubjectTopics([]);
      setTopicId("");
      setTasks([]); setMastery([]); setNotes([]); setRevisions([]);
      setGraph({ nodes: [], edges: [] }); setMistakes([]); setRecommendations([]);
      return;
    }
    const controller = new AbortController();
    const id = Number(subjectId);
    Promise.all([
      listStudyTasks(controller.signal, id),
      getMasteryAnalytics(controller.signal, id),
      listNotes(controller.signal, id),
      listDueRevisions(controller.signal, id),
      getConceptGraph(controller.signal, id),
      getMistakeAnalytics(controller.signal, id),
      getRecommendedQuestions(controller.signal, id),
      listUnits(id, controller.signal),
    ]).then(async ([taskRows, masteryResult, noteRows, revisionRows, graphResult, mistakeResult, recommendedRows, units]) => {
      if (controller.signal.aborted) return;
      setTasks(taskRows); setMastery(masteryResult.topics); setNotes(noteRows);
      setRevisions(revisionRows); setGraph(graphResult); setMistakes(mistakeResult.mistakes);
      setRecommendations(recommendedRows);
      const topicGroups = await Promise.all(units.map((unit) => listTopics(unit.id, controller.signal)));
      if (controller.signal.aborted) return;
      const allTopics = topicGroups.flat();
      setSubjectTopics(allTopics);
      setTopicId((current) => allTopics.some((item) => String(item.id) === current) ? current : "");
    }).catch(() => undefined);
    return () => controller.abort();
  }, [subjectId]);

  async function perform(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try { await action(); }
    catch (err) { setError(err instanceof Error ? err.message : "The operation failed."); }
    finally { setBusy(false); }
  }

  async function uploadSourceFile(file: File) {
    await perform(async () => {
      if (!subjectId) throw new Error("Choose a subject before uploading materials.");
      const uploaded = await uploadDocument(file, Number(subjectId));
      const refreshed = await listDocuments();
      onDocumentsChange?.(refreshed);
      setNoteDocumentIds((current) => [...current, uploaded.id]);
      setPyqDocument(String(uploaded.id));
      setNotice("File uploaded. Indexing its pages for textbook-grounded AI…");
      setIndexingDocumentId(uploaded.id);
      try {
        const result = await indexDocument(uploaded.id);
        setIndexedChunks((current) => ({ ...current, [uploaded.id]: result.chunks_created }));
        setNotice(`Uploaded and indexed ${file.name}: ${result.chunks_created} searchable passages created.`);
      } finally {
        setIndexingDocumentId(null);
      }
    });
  }

  async function indexSourceDocument(documentId: number) {
    setIndexingDocumentId(documentId);
    await perform(async () => {
      const result = await indexDocument(documentId);
      setIndexedChunks((current) => ({ ...current, [documentId]: result.chunks_created }));
      setNotice(`Indexed ${result.chunks_created} passages using ${result.embedding_model}.`);
    });
    setIndexingDocumentId(null);
  }

  async function askTutor() {
    await perform(async () => {
      const result = await chatWithTutor({ query: tutorQuery, model, subject_id: Number(subjectId) });
      setTutorAnswer(result.answer);
      setTutorCitations(result.citations);
    });
  }

  async function makeQuestions() {
    await perform(async () => {
      const result = await generateQuestions({
        topic, question_type: questionType, difficulty, mode,
        ...(subjectId ? { subject_id: Number(subjectId) } : {}),
        ...(topicId ? { topic_id: Number(topicId) } : {}),
        count: Number(count), marks: Number(marks), model,
      });
      setQuestions(result);
      setAnswers({});
      setAttempts({});
      setNotice(`Generated ${result.length} question(s). Review them before using them in a formal assessment.`);
    });
  }

  async function submitAnswer(question: StudyQuestion) {
    await perform(async () => {
      const answer = answers[question.id] ?? "";
      if (!answer.trim()) throw new Error("Enter an answer first.");
      const result = question.question_type === "mcq" || question.question_type === "true_false"
        ? await submitQuestionAttempt(question.id, answer)
        : await evaluateWrittenAnswer({ question_id: question.id, answer, model });
      setAttempts((current) => ({ ...current, [question.id]: result }));
      setMastery((await getMasteryAnalytics(undefined, Number(subjectId))).topics);
      setMistakes((await getMistakeAnalytics(undefined, Number(subjectId))).mistakes);
      setRecommendations(await getRecommendedQuestions(undefined, Number(subjectId)));
    });
  }

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await perform(async () => {
      const created = await createStudyTask({
        title: taskTitle, estimated_minutes: Number(taskMinutes), priority: taskPriority,
        subject_id: Number(subjectId),
        ...(taskDue ? { due_date: taskDue } : {}),
      });
      setTasks((current) => [...current, created]);
      setTaskTitle("");
      setNotice("Task saved to your local planner.");
    });
  }

  async function completeTask(task: StudyTask) {
    await perform(async () => {
      const updated = await updateStudyTask(task.id, task.status === "completed" ? "pending" : "completed");
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
    });
  }

  async function makePaper() {
    await perform(async () => {
      const requestedCount = Number(paperCount);
      if (requestedCount < 1 || requestedCount > 10) {
        throw new Error("Qwen exam generation currently supports 1–10 questions per paper.");
      }
      if (!model) throw new Error("Install/select a local Qwen chat model first.");
      const generated = await generateQuestions({
        subject_id: Number(subjectId),
        topic: topic.trim() || activeSubject?.name || "Course topics",
        question_type: "long",
        difficulty: (examDifficulty || "medium") as "easy" | "medium" | "hard",
        count: requestedCount,
        marks: Number(paperMarks) / requestedCount,
        mode: "ai_expanded",
        model,
      });
      setPaper(generated);
      setNotice(`Qwen generated a ${generated.length}-question practice paper. Review the questions before attempting it.`);
    });
  }

  async function makeAiNotes() {
    await perform(async () => {
      if (!noteDocumentIds.length) throw new Error("Select at least one PDF or PowerPoint file.");
      const result = await generateAiNotes({
        document_ids: noteDocumentIds,
        model,
        style: notesStyle,
        subject_id: Number(subjectId),
        ...(notesInstructions.trim() ? { instructions: notesInstructions.trim() } : {}),
      });
      setGeneratedNotes(result);
      const saved = await createNote({
        title: result.title,
        content: result.content,
        tags: ["ai-generated", "source-grounded"],
        subject_id: Number(subjectId),
      });
      setNotes((current) => [saved, ...current]);
      setNotice("AI notes generated and saved to your local notes.");
    });
  }

  async function makeFormula() {
    await perform(async () => {
      const result = await generateFormulaSheet({ topic: formula, model, subject_id: Number(subjectId) });
      setFormulaResult(result.content);
    });
  }

  async function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await perform(async () => {
      const created = await createNote({ title: noteTitle, content: noteContent, subject_id: Number(subjectId) });
      setNotes((current) => [created, ...current]);
      setNoteTitle("");
      setNoteContent("");
      setNotice("Note saved locally.");
    });
  }

  async function addRevisionItem() {
    await perform(async () => {
      const created = await createRevisionItem(Number(revisionTopicId));
      setRevisions((current) => current.some((item) => item.id === created.id) ? current : [...current, created]);
      setNotice("Topic added to spaced repetition.");
    });
  }

  async function markRevision(item: RevisionItem, quality: number) {
    await perform(async () => {
      await reviewRevisionItem(item.id, quality);
      setRevisions((current) => current.filter((entry) => entry.id !== item.id));
      setNotice("Review saved. The next due date has been scheduled.");
    });
  }

  async function makeViva() {
    await perform(async () => {
      const result = await generateVivaTurn({ query: topic || tutorQuery, model, subject_id: Number(subjectId) });
      setViva(result.question);
    });
  }

  async function runPyq() {
    await perform(async () => {
      const result = await analyzePyq({
        document_id: Number(pyqDocument),
        topic_names: pyqTopics.split(",").map((value) => value.trim()).filter(Boolean),
        subject_id: Number(subjectId),
      });
      setPyqResult(result.topics);
      setNotice(result.caveat);
    });
  }

  return (
    <section className={embeddedWorkspace ? "learning-studio panel learning-embedded" : "learning-studio panel"} data-embedded={embeddedWorkspace ?? ""} data-active={activeWorkspace}>
      {!embeddedWorkspace && <div className="panel-heading">
        <div><small>SUBJECT WORKSPACE · LOCAL AI · PRACTICE</small><h2>Learning studio</h2></div>
        <span className="local-pill">Runs on your Mac</span>
      </div>}
      {!embeddedWorkspace && <div className="subject-workspace-selector">
        <label htmlFor="learning-subject">Active subject</label>
        <select id="learning-subject" value={subjectId} onChange={(event) => {
          setSubjectId(event.target.value); setSubjectTopics([]); setTopicId(""); setQuestions([]); setPaper([]);
          setTutorAnswer(""); setTutorCitations([]); setGeneratedNotes(null); setFormulaResult("");
          setViva(""); setPyqResult([]); setNoteDocumentIds([]); setError(""); setNotice("");
        }}>
          <option value="">Choose a subject</option>
          {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} · {subject.name}</option>)}
        </select>
        {activeSubject && <p className="muted-copy">{activeSubject.credits} credits · {subjectDocuments.length} library file(s) · {subjectTopics.length} syllabus topic(s)</p>}
      </div>}
      {!subjects.length && <div className="empty-state"><strong>Add a subject to start learning</strong><p>Create a subject first. Its library rack, materials and study tools will appear here.</p></div>}
      {activeSubject && <p className="muted-copy">Every tool below is scoped to {activeSubject.code} · {activeSubject.name}. Your materials, questions, notes and progress stay within this subject.</p>}
      {activeSubject && <article className="learning-card learning-library-card" data-area="notes">
        <small>00 · LOCAL KNOWLEDGE LIBRARY</small><h3>Course materials</h3>
        <p>Upload PDFs or PowerPoint decks. StudyDesk extracts their text, creates local Nomic embeddings and makes the passages searchable by Qwen.</p>
        <label>Upload course material<input type="file" accept=".pdf,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) void uploadSourceFile(file); }} /></label>
        {subjectDocuments.length > 0 ? <div className="learning-document-list">{subjectDocuments.map((doc) => <div className="learning-document-row" key={doc.id}>
          <span><strong>{doc.original_filename}</strong><small>{doc.page_count} page/slide(s) · {(doc.size_bytes / 1024 / 1024).toFixed(1)} MB{indexedChunks[doc.id] !== undefined ? ` · ${indexedChunks[doc.id]} indexed passages` : ""}</small></span>
          <button type="button" className="secondary" disabled={busy || indexingDocumentId !== null} onClick={() => void indexSourceDocument(doc.id)}>{indexingDocumentId === doc.id ? "Indexing…" : indexedChunks[doc.id] !== undefined ? "Re-index" : "Index for AI"}</button>
        </div>)}</div> : <p className="muted-copy">No course materials uploaded for this subject yet.</p>}
      </article>}
      {activeSubject && <><div className="learning-model">
        <label htmlFor="learning-model">Ollama model</label>
        <select id="learning-model" value={model} onChange={(event) => setModel(event.target.value)}>
          <option value="">Select an installed model</option>
          {chatModels.map((name) => <option value={name} key={name}>{name}</option>)}
        </select>
        {!chatModels.length && <small>Start Ollama and install a chat model to enable AI tools. Embedding-only models are intentionally excluded.</small>}
      </div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      {notice && <p className="learning-notice" role="status">{notice}</p>}
      {!embeddedWorkspace && <nav className="learning-tabs" aria-label="Learning workspace sections">
        {([{ id: "study", label: "Study tools" }, { id: "notes", label: "AI notes" }, { id: "questions", label: "Question studio" }, { id: "exams", label: "Examinations" }, { id: "planner", label: "Planner" }, { id: "progress", label: "Progress" }] as const).map((tab) => <button key={tab.id} type="button" className={activeWorkspace === tab.id ? "active" : ""} onClick={() => setActiveWorkspace(tab.id)}>{tab.label}</button>)}
      </nav>}
      <div className="learning-grid" data-active={activeWorkspace}>
        <article className="learning-card tutor-card" data-area="study">
          <small>02 · LOCAL TUTOR</small><h3>Ask your materials</h3>
          <textarea aria-label="Tutor question" placeholder="Ask a question about your uploaded notes…" value={tutorQuery} onChange={(event) => setTutorQuery(event.target.value)} />
          <button className="primary" disabled={busy || !model || tutorQuery.trim().length < 2} onClick={() => void askTutor()}>{busy ? "Working…" : "Ask local tutor"}</button>
          {tutorAnswer && <div className="learning-output"><p>{tutorAnswer}</p>{tutorCitations.map((citation, index) => <details key={index}><summary>{citation.document_name} · page {citation.page_number}</summary><p>{citation.excerpt}</p></details>)}</div>}
        </article>
        <article className="learning-card" data-area="questions">
          <small>01 · QUESTION STUDIO</small><h3>Generate practice</h3>
          <label>Topic<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Predicate logic" /></label>
          <div className="learning-form-row"><label>Topic link<select value={topicId} onChange={(event) => setTopicId(event.target.value)}><option value="">No topic link</option>{subjectTopics.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label></div>
          <div className="learning-form-row">
            <label>Type<select value={questionType} onChange={(event) => setQuestionType(event.target.value)}><option value="mcq">MCQ</option><option value="short">Short answer</option><option value="long">Long answer</option><option value="proof">Proof</option><option value="numerical">Numerical</option><option value="true_false">True / false</option><option value="fill_blank">Fill blank</option></select></label>
            <label>Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          </div>
          <div className="learning-form-row">
            <label>Mode<select value={mode} onChange={(event) => setMode(event.target.value)}><option value="source_grounded">Source-grounded</option><option value="ai_expanded">AI-expanded</option></select></label>
            <label>Count<input type="number" min="1" max="10" value={count} onChange={(event) => setCount(event.target.value)} /></label>
            <label>Marks each<input type="number" min="1" max="100" value={marks} onChange={(event) => setMarks(event.target.value)} /></label>
          </div>
          <button className="primary" disabled={busy || !model || topic.trim().length < 2} onClick={() => void makeQuestions()}>Generate questions</button>
        </article>
        <article className="learning-card" id="exam-builder" data-area="exams">
          <small>01 · QWEN EXAM BUILDER</small><h3>Generate a fresh practice paper</h3>
          <p>Qwen creates new subject-focused questions using your selected topic and difficulty. Review the paper before attempting it.</p>
          <label>Paper topic<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Dynamic programming" /></label>
          <div className="learning-form-row">
            <label>Questions<input type="number" min="1" max="10" value={paperCount} onChange={(event) => setPaperCount(event.target.value)} /></label>
            <label>Total marks<input type="number" min="1" value={paperMarks} onChange={(event) => setPaperMarks(event.target.value)} /></label>
          </div>
          <div className="learning-form-row">
            <span className="muted-copy">Paper source: {activeSubject?.code}</span>
            <label>Difficulty<select value={examDifficulty} onChange={(event) => setExamDifficulty(event.target.value)}><option value="">Any difficulty</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          </div>
          <button className="secondary" disabled={busy} onClick={() => void makePaper()}>Generate with Qwen</button>
          {paper.length > 0 && <div className="learning-output"><strong>Practice paper · {paper.reduce((sum, item) => sum + item.marks, 0)} marks</strong>{paper.map((item, index) => <p key={item.id}>{index + 1}. {item.prompt} <b>({item.marks})</b></p>)}</div>}
        </article>
        <article className="learning-card" id="planner" data-area="planner">
          <small>01 · STUDY PLANNER</small><h3>Plan your work</h3>
          <form onSubmit={(event) => void addTask(event)}>
            <label>Task<input required value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} placeholder="Revise unit 2" /></label>
            <div className="learning-form-row"><label>Minutes<input type="number" min="5" max="1440" value={taskMinutes} onChange={(event) => setTaskMinutes(event.target.value)} /></label><label>Due date<input type="date" value={taskDue} onChange={(event) => setTaskDue(event.target.value)} /></label></div>
            <label>Priority<select value={taskPriority} onChange={(event) => setTaskPriority(event.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
            <button className="primary" disabled={busy || !taskTitle.trim()}>Add task</button>
          </form>
          <div className="task-list">{tasks.map((task) => <div key={task.id} className="task-item"><button aria-label={task.status === "completed" ? "Reopen task" : "Complete task"} onClick={() => void completeTask(task)}>{task.status === "completed" ? "✓" : "○"}</button><span className={task.status === "completed" ? "task-done" : ""}>{task.title}<small>{task.estimated_minutes} min{task.due_date ? ` · ${task.due_date}` : ""}</small></span></div>)}</div>
        </article>
        <article className="learning-card" data-area="exams">
          <small>02 · PAST-PAPER ANALYSIS</small><h3>Explore past-paper topics</h3>
          <label>Indexed PDF<select value={pyqDocument} onChange={(event) => setPyqDocument(event.target.value)}><option value="">Choose a document</option>{subjectDocuments.map((doc) => <option key={doc.id} value={doc.id}>{doc.original_filename}</option>)}</select></label>
          <label>Topics, separated by commas<input value={pyqTopics} onChange={(event) => setPyqTopics(event.target.value)} placeholder="LTL, CTL, Hoare logic" /></label>
          <button className="secondary" disabled={busy || !pyqDocument || !pyqTopics.trim()} onClick={() => void runPyq()}>Analyze keyword frequency</button>
          {pyqResult.map((item) => <p className="compact-result" key={item.topic}>{item.topic}: {item.keyword_occurrences} match(es), page(s) {item.pages_mentioned.join(", ") || "—"}</p>)}
        </article>
        <article className="learning-card notes-maker-card" data-area="notes">
          <small>01 · AI NOTES MAKER</small><h3>Turn slides into study notes</h3>
          <p>Choose course files, select a note style, then generate structured notes. This reads extracted PDF pages or PowerPoint slides directly; embedding/indexing is not required.</p>
          <div className="notes-source-picker"><strong>1. Choose source files</strong>
            {subjectDocuments.length ? subjectDocuments.map((doc) => <label className="notes-source-option" key={doc.id}>
              <input type="checkbox" checked={noteDocumentIds.includes(doc.id)} onChange={(event) => setNoteDocumentIds((current) => event.target.checked ? [...current, doc.id] : current.filter((id) => id !== doc.id))} />
              <span><b>{doc.original_filename}</b><small>{doc.page_count} page/slide(s) · {(doc.size_bytes / 1024 / 1024).toFixed(1)} MB</small></span>
            </label>) : <p className="muted-copy">Upload a PDF or .pptx in Course materials above. Scanned/image-only PDFs may need OCR before notes can be generated.</p>}
            <small className="notes-selection-count">{noteDocumentIds.length} file(s) selected</small>
          </div>
          <label>2. Note style<select value={notesStyle} onChange={(event) => setNotesStyle(event.target.value as typeof notesStyle)}><option value="detailed">Detailed notes</option><option value="concise">Concise revision notes</option><option value="exam_focused">Exam-focused notes</option></select></label>
          <label>3. Extra instructions (optional)<textarea value={notesInstructions} onChange={(event) => setNotesInstructions(event.target.value)} placeholder="e.g. Preserve theorem statements; include worked examples." /></label>
          <button className="primary notes-generate-button" disabled={busy || !model || !noteDocumentIds.length} onClick={() => void makeAiNotes()}>{busy ? "Generating notes with Ollama…" : "Generate and save notes"}</button><small className="notes-help">If generation fails, check that Ollama is running and the selected chat model is installed. Large files may take a few minutes.</small>
          {generatedNotes && <div className="learning-output notes-generated-output"><strong>{generatedNotes.title}</strong><pre>{generatedNotes.content}</pre><small>Sources: {generatedNotes.source_pages.map((source) => `${source.document_name}, p./slide ${source.page_number}`).join(" · ")}</small>{generatedNotes.truncated && <p>Source text was truncated to fit the local model context. Generate notes for fewer files for fuller coverage.</p>}</div>}
        </article>
        <article className="learning-card" data-area="formula">
          <small>03 · FORMULA SHEET</small><h3>Build revision notes</h3>
          <label>Topic<input value={formula} onChange={(event) => setFormula(event.target.value)} placeholder="e.g. Fourier series" /></label>
          <button className="secondary" disabled={busy || !model || formula.trim().length < 2} onClick={() => void makeFormula()}>Generate from sources</button>
          {formulaResult && <pre className="learning-output">{formulaResult}</pre>}
        </article>
        <article className="learning-card" data-area="study">
          <small>04 · VIVA PRACTICE</small><h3>Test your recall aloud</h3>
          <p>Generates one source-grounded oral question. Speech capture and answer scoring are a later device-tested stage.</p>
          <button className="secondary" disabled={busy || !model || !(topic || tutorQuery).trim()} onClick={() => void makeViva()}>Ask me a viva question</button>
          {viva && <div className="learning-output">{viva}</div>}
        </article>
        <article className="learning-card" data-area="progress">
          <small>01 · PERFORMANCE</small><h3>Review performance</h3>
          <p>Current mastery estimate is historical marks-weighted accuracy, not a guaranteed retention score.</p>
          {mastery.length ? mastery.map((item) => <div className="mastery-row" key={item.topic_id}><span>{subjectTopicsById.get(item.topic_id) ?? `Topic #${item.topic_id}`}<small>{item.attempts} attempt(s)</small></span><strong>{item.accuracy_percent}%</strong></div>) : <p className="muted-copy">Complete questions linked to topics to build your performance history.</p>}
          {mistakes.length > 0 && <div><strong>Recurring mistakes</strong>{mistakes.slice(0, 5).map((item) => <div className="mastery-row" key={item.tag}><span>{item.tag}</span><strong>{item.occurrences}×</strong></div>)}</div>}
          {recommendations.length > 0 && <div><strong>Recommended practice</strong>{recommendations.slice(0, 3).map((item) => <p className="compact-result" key={item.id}>{item.prompt}</p>)}</div>}
        </article>
        <article className="learning-card" data-area="study">
          <small>05 · PERSONAL NOTES</small><h3>Capture what you learn</h3>
          <form onSubmit={(event) => void saveNote(event)}>
            <label>Note title<input required value={noteTitle} onChange={(event) => setNoteTitle(event.target.value)} placeholder="Key ideas from today's lecture" /></label>
            <label>Content<textarea value={noteContent} onChange={(event) => setNoteContent(event.target.value)} placeholder="Write definitions, explanations, examples…" /></label>
            <button className="primary" disabled={busy || !noteTitle.trim()}>Save note</button>
          </form>
          <div className="task-list">{notes.slice(0, 5).map((note) => <div className="task-item" key={note.id}><span><b>{note.title}</b><small>{note.content.slice(0, 100) || "Empty note"}</small></span></div>)}</div>
        </article>
        <article className="learning-card" data-area="planner">
          <small>02 · SPACED REPETITION</small><h3>Review topics on schedule</h3>
          <label>Topic<select value={revisionTopicId} onChange={(event) => setRevisionTopicId(event.target.value)}><option value="">Choose a topic</option>{subjectTopics.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
          <button className="secondary" disabled={busy || !revisionTopicId} onClick={() => void addRevisionItem()}>Add topic to revision</button>
          {revisions.map((item) => <div className="revision-item" key={item.id}><span>{subjectTopicsById.get(item.topic_id) ?? `Topic #${item.topic_id}`}<small>Due {new Date(item.due_at).toLocaleDateString()}</small></span><label>Recall quality<select aria-label={`Recall quality for topic ${item.topic_id}`} defaultValue="4" onChange={(event) => void markRevision(item, Number(event.target.value))}><option value="0">0 · Forgot</option><option value="1">1 · Very hard</option><option value="2">2 · Hard</option><option value="3">3 · Difficult</option><option value="4">4 · Good</option><option value="5">5 · Easy</option></select></label></div>)}
          {!revisions.length && <p className="muted-copy">No reviews due. Add a topic to begin a spaced-repetition schedule.</p>}
        </article>
        <article className="learning-card" data-area="progress">
          <small>02 · KNOWLEDGE GRAPH</small><h3>Connect concepts</h3>
          <p>Concept nodes and typed relationships are stored locally and exposed through the graph API.</p>
          {graph.nodes.slice(0, 10).map((node) => <div className="mastery-row" key={node.id}><span>{node.title}<small>Concept #{node.id}</small></span><small>{graph.edges.filter((edge) => edge.source === node.id || edge.target === node.id).length} link(s)</small></div>)}
          {!graph.nodes.length && <p className="muted-copy">No concept nodes yet. The concept graph API is ready for concept and relationship entry.</p>}
        </article>
      </div>
      </>}
      {activeSubject && questions.length > 0 && <section className="generated-questions" data-area="questions"><div className="panel-heading"><div><small>QUESTION BANK</small><h3>Generated questions</h3></div><span>{questions.length} item(s)</span></div>
        {questions.map((question, index) => <article className="generated-question" key={question.id}>
          <div className="question-meta"><span>Q{index + 1}</span><span>{question.difficulty}</span><span>{question.marks} marks</span><span>{question.mode.replace("_", " ")}</span></div>
          <p>{question.prompt}</p>
          {question.options?.map((option) => <label className="question-option" key={option.label}><input type="radio" name={`question-${question.id}`} value={option.label} checked={answers[question.id] === option.label} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} /> <b>{option.label}.</b> {option.text}</label>)}
          {(!question.options || question.question_type !== "mcq") && <textarea aria-label={`Answer question ${index + 1}`} placeholder="Write your answer…" value={answers[question.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} />}
          <button className="secondary" disabled={busy || !model && question.question_type !== "mcq"} onClick={() => void submitAnswer(question)}>Submit answer</button>
          {attempts[question.id] && <div className="attempt-feedback"><strong>{attempts[question.id].score} / {attempts[question.id].max_score}</strong><p>{attempts[question.id].feedback}</p></div>}
          {question.source_refs.length > 0 && <small className="source-note">Sources: {question.source_refs.map((ref) => `${ref.document_name}, p. ${ref.page_number}`).join(" · ")}</small>}
        </article>)}
      </section>}
    </section>
  );
}

export default LearningStudio;
