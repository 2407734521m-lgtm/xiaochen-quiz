export type Step = 'intro' | 'question' | 'score' | 'letter' | 'valentine' | 'game';

export interface QuizState {
  step: Step;
  questionIndex: number;
  /** 每题拼进回信的句子 */
  answers: string[];
  /** 每题的原始答案（选择题为选项文字，滑杆为数字字符串，文本题为原文） */
  rawAnswers: string[];
  /** 每题累计停留秒数 */
  dwellSeconds: number[];
  /** 开始答题时间（ISO 字符串），未开始为 null */
  startedAt: string | null;
  /** 是否已提交过最终结果（进入 score 步骤时提交一次） */
  submitted: boolean;
  emailSent: boolean;
  reachedEnd: boolean;
  yesClicked: boolean;
}

export type QuizAction =
  | { type: 'START_QUIZ' }
  | { type: 'ANSWER_QUESTION'; letterSegment: string; raw: string }
  | { type: 'RECORD_DWELL'; index: number; seconds: number }
  | { type: 'NEXT_QUESTION'; dwellSeconds?: number }
  | { type: 'PREVIOUS_QUESTION'; dwellSeconds?: number }
  | { type: 'SHOW_SCORE' }
  | { type: 'SHOW_LETTER' }
  | { type: 'SHOW_VALENTINE' }
  | { type: 'MARK_EMAIL_SENT' }
  | { type: 'MARK_SUBMITTED' }
  | { type: 'MARK_YES_CLICKED' }
  | { type: 'RESTORE_STATE'; state: QuizState }
  | { type: 'SHOW_GAME' }
  | { type: 'NAVIGATE_TO'; step: Step; questionIndex: number; dwellSeconds?: number };
