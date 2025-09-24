
export interface Question {
  category: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export type Difficulty = Question['difficulty'];

export interface Player {
  name: string;
  elo: number;
  league: string;
}

export interface Opponent {
    name: string;
    elo: number;
    score: number;
}

export interface QuizResult {
  score: number;
  time: number;
  correctAnswers: number;
  totalQuestions: number;
  eloChange: number;
  opponent: Opponent;
  win: boolean;
}

export interface PracticeResult {
  correctAnswers: number;
  totalQuestions: number;
}

export interface LeaderboardEntry {
  name: string;
  elo: number;
}

export interface League {
    name: string;
    eloRange: string;
    icon: string;
    color: string;
}

export enum GameState {
  Home,
  Quiz,
  Results,
  PracticeQuiz,
  PracticeResults,
}

export enum AnswerState {
  UNANSWERED,
  CORRECT,
  INCORRECT
}