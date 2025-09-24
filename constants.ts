
import { LeaderboardEntry, League, Opponent } from "./types";

export const QUIZ_LENGTH = 6;

export const CATEGORIES = [
    "Logical Reasoning",
    "Quantitative Aptitude",
    "Data Interpretation",
    "Verbal Ability",
    "Technical Aptitude"
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { name: 'QuantumLeap', elo: 1850 },
  { name: 'SyntaxSorcerer', elo: 1780 },
  { name: 'LogicLord', elo: 1720 },
  { name: 'DataDynamo', elo: 1650 },
  { name: 'CodeCrusader', elo: 1590 },
  { name: 'ByteBard', elo: 1510 },
  { name: 'PixelPilot', elo: 1450 },
  { name: 'CircuitSavvy', elo: 1380 },
];

export const INITIAL_LEAGUES: League[] = [
    { name: 'Bronze', eloRange: '0-1199', icon: '🥉', color: 'text-amber-600' },
    { name: 'Silver', eloRange: '1200-1499', icon: '🥈', color: 'text-slate-400' },
    { name: 'Gold', eloRange: '1500-1799', icon: '🥇', color: 'text-yellow-400' },
    { name: 'Platinum', eloRange: '1800-2099', icon: '💎', color: 'text-cyan-400' },
    { name: 'Master', eloRange: '2100+', icon: '👑', color: 'text-violet-400' },
];

export const OPPONENT_PROFILES: Omit<Opponent, 'score'>[] = [
    { name: "EchoBot", elo: 950 },
    { name: "CircuitBreaker", elo: 1050 },
    { name: "LogicLoop", elo: 1150 },
    { name: "DataDiver", elo: 1250 },
    { name: "SyntaxSlayer", elo: 1350 },
    { name: "QuantKing", elo: 1450 },
    { name: "AptitudeAce", elo: 1600 },
    { name: "Brainiac_AI", elo: 1800 },
];
