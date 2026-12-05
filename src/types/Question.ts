export interface BaseQuestion {
  id: string;
  question: string;
  designVariant: string;
}

export interface MultipleChoiceOption {
  text: string;
  letterSegment: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multipleChoice';
  options: MultipleChoiceOption[];
}

export interface HeartRatingOption {
  hearts: number;
  letterSegment: string;
}

export interface HeartRatingQuestion extends BaseQuestion {
  type: 'heartRating';
  maxHearts: number;
  options: HeartRatingOption[];
}

export interface YesNoOption {
  value: 'yes' | 'no';
  text: string;
  letterSegment: string;
}

export interface YesNoQuestion extends BaseQuestion {
  type: 'yesNo';
  options: [YesNoOption, YesNoOption];
}

export interface EmojiReactionOption {
  emoji: string;
  label: string;
  letterSegment: string;
}

export interface EmojiReactionQuestion extends BaseQuestion {
  type: 'emojiReaction';
  options: EmojiReactionOption[];
}

/** 0–100 滑杆题：答案 raw 为数字字符串，回信句按分数区间生成 */
export interface SliderQuestion extends BaseQuestion {
  type: 'slider';
  min?: number;
  max?: number;
  hint?: string;
}

/** 多行文本题：必填非空，原文完整保留进回信 */
export interface TextQuestion extends BaseQuestion {
  type: 'text';
  hint?: string;
  placeholder?: string;
}

/** 收尾题：滑杆打分 + 一句真心话（真心话可空） */
export interface FinalQuestion extends BaseQuestion {
  type: 'final';
  hint?: string;
  placeholder?: string;
}

export type Question =
  | MultipleChoiceQuestion
  | HeartRatingQuestion
  | YesNoQuestion
  | EmojiReactionQuestion
  | SliderQuestion
  | TextQuestion
  | FinalQuestion;
