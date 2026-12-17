import { courseNotes, type BankQuestion } from "./studyContent";

const tasks = [
  "Define the central idea and explain why it matters in this course.",
  "Explain the mechanism step by step, naming the assumptions at each step.",
  "Compare this topic with the closest related concept and give two precise differences.",
  "Construct a worked example and show every intermediate step.",
  "Solve a fresh exam-style problem that tests the core rule rather than recalling a definition.",
  "A student gives an incorrect solution to a problem in this area. Identify the first invalid step and repair it.",
  "State the formal conditions under which the main result or method is valid.",
  "Derive the result from its underlying definition instead of quoting it.",
  "Apply the concept to a realistic system-design or case-study scenario.",
  "Explain what changes when one important assumption is removed.",
  "Create a counterexample to a tempting but false claim about this topic.",
  "Trace a complete instance by hand, recording the state after every operation.",
  "Design an efficient method for a new problem in this area and justify the choice.",
  "Analyse the best-case, average-case and worst-case behaviour where applicable.",
  "Identify the invariants or properties that must remain true throughout the method.",
  "Prove correctness using an appropriate proof structure and state the conclusion clearly.",
  "Calculate the result for a non-trivial set of input values, showing units or representation where relevant.",
  "Explain the most common edge cases and how a correct solution handles each one.",
  "Translate a verbal requirement into a precise mathematical, relational, logical or system representation.",
  "Evaluate two competing approaches and defend which is preferable under stated constraints.",
  "Explain the effect of changing the input size, data distribution, system configuration or environmental condition.",
  "Build a compact decision procedure for recognising when this concept should be used in an exam.",
  "Interpret a diagram, table, trace or scenario and extract the conclusion it supports.",
  "Connect this topic to an earlier topic in the same subject and explain the dependency.",
  "Develop a multi-part question that combines this topic with one neighbouring syllabus concept, then solve it.",
  "List the necessary steps in a complete exam answer and explain what evidence earns credit.",
  "Diagnose a boundary case where a naive implementation or explanation fails.",
  "Give a reasoned critique of a proposed solution, including correctness and efficiency or impact.",
  "Formulate a new problem that tests transfer of understanding, then provide a model solution outline.",
  "Write a concise synthesis of the topic, including its governing principle, limitations and a representative application."
] as const;

const types: BankQuestion["type"][] = [
  "short", "long", "long", "numerical", "numerical", "proof", "short", "proof", "long", "long",
  "proof", "numerical", "long", "numerical", "proof", "proof", "numerical", "short", "long", "long",
  "long", "short", "numerical", "long", "long", "short", "proof", "long", "long", "short"
];
const marks = [3,5,5,6,8,6,4,8,8,6,6,6,10,8,6,10,8,5,6,8,6,4,6,5,10,4,8,8,10,5];
const difficulty: BankQuestion["difficulty"][] = [
  "easy","medium","medium","medium","hard","medium","medium","hard","medium","hard",
  "hard","medium","hard","hard","hard","hard","hard","medium","medium","hard",
  "medium","easy","medium","medium","hard","medium","hard","hard","hard","medium"
];

export const topicPracticeQuestions: BankQuestion[] = courseNotes.flatMap((note) =>
  note.sections.flatMap((section, sectionIndex) =>
    tasks.map((task, index) => {
      const keyPoint = section.keyPoints?.[index % Math.max(1, section.keyPoints.length)] ?? section.body;
      const prompt = `${section.heading}: ${task} Focus your answer on ${keyPoint.replace(/[.]+$/, "")}. Use a clearly stated example or justification where appropriate.`;
      return {
        id: `topic-${note.subject.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${sectionIndex + 1}-${index + 1}`,
        subject: note.subject,
        topic: section.heading.replace(/^\\d+\\.\\s*/, ""),
        prompt,
        type: types[index],
        marks: marks[index],
        difficulty: difficulty[index],
        source: `Original exam-style practice based on the uploaded ${note.textbook} and the recorded course syllabus; not a verbatim textbook or PYQ transcription.`,
        sourceKind: "original",
        answer: `Model-answer checklist: (1) define the relevant terms precisely; (2) explain the governing principle for ${section.heading}; (3) address this focus point: ${keyPoint}; (4) show the requested reasoning, calculation, trace or comparison; (5) state assumptions and edge cases; (6) finish with a clear conclusion. Use the textbook's terminology and diagrams/notation where applicable.`
      } satisfies BankQuestion;
    })
  )
);
