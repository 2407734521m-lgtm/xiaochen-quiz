import type { Question } from '../types/Question';

export interface QuizAnswerPayload {
  id: string;
  question: string;
  answer: string;
  dwellSeconds: number;
}

export interface QuizSubmissionPayload {
  to: string;
  from: string;
  startedAt: string;
  finishedAt: string;
  totalSeconds: number;
  answers: QuizAnswerPayload[];
}

const LAST_SUBMISSION_KEY = 'couple-quiz-last-submission';
const PROGRESS_KEY = 'couple-quiz-progress';
const SESSION_ID_KEY = 'couple-quiz-session-id';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** 本次答题会话 id：前端生成 uuid，后端以它 upsert 同一会话的进度。 */
export function getSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_ID_KEY);
    if (existing && UUID_RE.test(existing)) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(SESSION_ID_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** 重新开始答题时换新会话 id，避免覆盖上一条记录。 */
export function resetSessionId(): string {
  const id = crypto.randomUUID();
  try {
    localStorage.setItem(SESSION_ID_KEY, id);
  } catch {
    // localStorage 不可用时静默忽略
  }
  return id;
}

export function buildPayload(args: {
  to: string;
  from: string;
  startedAt: string | null;
  finishedAt?: string;
  questions: Question[];
  rawAnswers: string[];
  dwellSeconds: number[];
}): QuizSubmissionPayload {
  const answers: QuizAnswerPayload[] = args.questions
    .map((q, i) => ({
      id: q.id,
      question: q.question,
      answer: args.rawAnswers[i] ?? '',
      dwellSeconds: round1(args.dwellSeconds[i] ?? 0),
    }))
    .filter((a) => a.answer !== '');

  return {
    to: args.to,
    from: args.from,
    startedAt: args.startedAt ?? new Date().toISOString(),
    finishedAt: args.finishedAt ?? new Date().toISOString(),
    totalSeconds: round1(answers.reduce((sum, a) => sum + a.dwellSeconds, 0)),
    answers,
  };
}

/**
 * 把进度/结果发到后端 RPC（couple_quiz_submit）。
 * fire-and-forget：失败静默（本地备份仍在），绝不阻断答题。
 * 注意：fetch 是真 Promise，但仍按 .then(()=>undefined,()=>undefined) 收尾，
 * 避免未处理拒绝；不要写成裸 void 丢弃。
 */
function postToBackend(
  payload: QuizSubmissionPayload,
  status: 'in_progress' | 'completed',
  currentIndex: number,
): void {
  const apiUrl = import.meta.env.VITE_QUIZ_API_URL as string | undefined;
  const anonKey = import.meta.env.VITE_QUIZ_ANON_KEY as string | undefined;
  if (!apiUrl || !anonKey) return;

  const body = {
    p_id: getSessionId(),
    p_to: payload.to,
    p_from: payload.from,
    p_status: status,
    p_started_at: payload.startedAt,
    p_finished_at: status === 'completed' ? payload.finishedAt : null,
    p_total_seconds: payload.totalSeconds,
    p_current_index: currentIndex,
    p_answers: payload.answers,
  };

  fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
    body: JSON.stringify(body),
  }).then(
    () => undefined,
    () => undefined,
  );
}

/** 每答一题存一次进度：本地备份 + 实时提交后端（未答完后台也能看到）。 */
export function saveProgress(payload: QuizSubmissionPayload, currentIndex: number): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(payload));
  } catch {
    // localStorage 不可用时静默忽略
  }
  postToBackend(payload, 'in_progress', currentIndex);
}

/** 进入契合度页时提交最终结果（completed），同时保留本地备份。 */
export function submitQuiz(payload: QuizSubmissionPayload, currentIndex: number): void {
  try {
    localStorage.setItem(LAST_SUBMISSION_KEY, JSON.stringify(payload));
  } catch {
    // localStorage 不可用时静默忽略
  }
  postToBackend(payload, 'completed', currentIndex);
}
