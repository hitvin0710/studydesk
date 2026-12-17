export type MpiTrackedQuestion = {
  id: string;
  topicId: number;
  topic: string;
  concept: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number;
  attemptedAt: number;
  durationSeconds: number;
  source: "revision" | "assembly" | "spaced-review";
};

export type MpiMistake = MpiTrackedQuestion & {
  intervalIndex: number;
  dueAt: number;
  reviewCount: number;
};

const STORAGE_KEY = "studydesk-mpi-learning-v1";
const intervals = [1, 3, 7, 14];

export function readMpiLearningData(): { attempts: MpiTrackedQuestion[]; mistakes: MpiMistake[] } {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : []
    };
  } catch {
    return { attempts: [], mistakes: [] };
  }
}

function writeData(data: { attempts: MpiTrackedQuestion[]; mistakes: MpiMistake[] }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function recordMpiAttempt(question: MpiTrackedQuestion, isCorrect: boolean, isReview = false) {
  const data = readMpiLearningData();
  data.attempts.push(question);
  const existing = data.mistakes.find(item => item.id === question.id);
  if (isCorrect && isReview) {
    if (existing) {
      const nextIndex = Math.min(existing.intervalIndex + 1, intervals.length - 1);
      existing.intervalIndex = nextIndex;
      existing.reviewCount += 1;
      existing.selectedIndex = question.selectedIndex;
      existing.attemptedAt = question.attemptedAt;
      existing.dueAt = question.attemptedAt + intervals[nextIndex] * 86400000;
      if (existing.reviewCount >= intervals.length && nextIndex === intervals.length - 1) {
        data.mistakes = data.mistakes.filter(item => item.id !== question.id);
      }
    }
  } else if (!isCorrect) {
    const mistake: MpiMistake = {
      ...question,
      intervalIndex: 0,
      dueAt: question.attemptedAt + intervals[0] * 86400000,
      reviewCount: 0
    };
    if (existing) Object.assign(existing, mistake);
    else data.mistakes.push(mistake);
  } else if (existing && !isReview) {
    // A normal correct attempt does not silently clear an existing spaced-repetition item.
  }
  writeData(data);
}

export function markMpiMistakeReviewed(id: string) {
  const data = readMpiLearningData();
  data.mistakes = data.mistakes.filter(item => item.id !== id);
  writeData(data);
}
