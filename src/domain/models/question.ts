export interface MediaAttachment {
  type: 'image' | 'video' | 'audio';
  url: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  type: 'multiple-choice';
  text: string;
  media?: MediaAttachment;
  options: { id: string; text: string }[];
  correctOptionId: string;
}

export interface TrueFalseQuestion {
  id: string;
  type: 'true-false';
  text: string;
  media?: MediaAttachment;
  correctAnswer: boolean;
}

export interface NumericQuestion {
  id: string;
  type: 'numeric';
  text: string;
  media?: MediaAttachment;
  correctAnswer: number;
}

export type Question =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | NumericQuestion;
