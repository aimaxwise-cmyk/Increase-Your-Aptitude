
import { Player, Opponent } from "../types";
import { OPPONENT_PROFILES } from "../constants";

const K_FACTOR = 32;

export const calculateEloChange = (playerElo: number, opponentElo: number, didWin: boolean): number => {
  const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  const actualScore = didWin ? 1 : 0;
  return Math.round(K_FACTOR * (actualScore - expectedScore));
};

export const calculateScore = (correctAnswers: number, timeTakenSeconds: number, totalQuestions: number): number => {
  const baseScore = correctAnswers * 100;
  // Bonus for speed: max 25 points per question if answered instantly
  const timePenalty = Math.min(timeTakenSeconds, totalQuestions * 25); 
  const score = baseScore - timePenalty + (correctAnswers * 20); // Bonus for correct answers
  return Math.max(0, score);
};

export const getOpponent = (player: Player): Opponent => {
    // Find an opponent with a similar Elo rating
    const sortedOpponents = [...OPPONENT_PROFILES].sort((a, b) => 
        Math.abs(a.elo - player.elo) - Math.abs(b.elo - player.elo)
    );
    
    const opponentProfile = sortedOpponents[0];
    
    // Simulate opponent's score based on their Elo
    // This is a simple simulation. A more complex one could factor in question difficulty.
    const correctAnswers = Math.round((opponentProfile.elo / 2000) * 6); // Max 6 correct
    const timeTaken = Math.round((Math.random() * 20) + 40); // 40-60 seconds
    const score = calculateScore(correctAnswers, timeTaken, 6);

    return {
        ...opponentProfile,
        score
    };
};
