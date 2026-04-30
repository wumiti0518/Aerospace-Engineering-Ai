export type QuestionType = 'mcq' | 'theory' | 'calculation';

export const COURSE_LIST = [
  '高等空气动力学',
  'Aircraft Propulsion',
  'Aircraft structural',
  'MANUFACTURING TECHNOLOGIES OF AEROSPACE MATERIALS',
  '飞机空调系统',
  'MECHANICAL MODELING AND SIMULATION OF AEROSPACE SYSTEMS',
  'MEASUREMENTS AND FLIGHT INSTRUMENTATION',
  'Aircraft System',
  'STRUCTURAL DYNAMICS AND AEROELASTICITY',
  'Laboratory of Aircraft Propulsion'
];

export interface Flashcard {
  id: string;
  subject: string;
  type: QuestionType;
  question: string;
  options?: string[]; // Only for mcq
  answer: string;
  explanation_en: string;
  explanation_cn: string;
  steps?: string; // Step-by-step breakdown
  createdAt?: number;
}

export interface ReviewData {
  cardId: string;
  repetition: number;
  interval: number;
  efactor: number;
  nextReviewDate: number; // timestamp in ms
  history: {
    date: number;
    quality: number; // 0-5
  }[];
}

export interface ProgressStats {
  cardsAttempted: number;
  correctBySubject: Record<string, number>;
  totalBySubject: Record<string, number>;
  correctByType: Record<QuestionType, number>;
  totalByType: Record<QuestionType, number>;
}
