import { Question } from './question';

export interface Quiz {
  id: string;
  title: string;
  category: string;
  questions: Question[];
}
