
import React, { useState, useEffect, useCallback } from 'react';
import { Player, GameState, QuizResult, LeaderboardEntry, League, PracticeResult, Difficulty } from './types';
import { INITIAL_LEADERBOARD, INITIAL_LEAGUES } from './constants';
import HomeScreen from './components/HomeScreen';
import QuizScreen from './components/QuizScreen';
import ResultsScreen from './components/ResultsScreen';
import PracticeResultsScreen from './components/PracticeResultsScreen';

const App: React.FC = () => {
  const [player, setPlayer] = useState<Player | null>(null);
  const [gameState, setGameState] = useState<GameState>(GameState.Home);
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);
  const [lastPracticeResult, setLastPracticeResult] = useState<PracticeResult | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);
  const [leagues, setLeagues] = useState<League[]>(INITIAL_LEAGUES);
  const [selectedDifficulties, setSelectedDifficulties] = useState<Difficulty[]>(['Easy', 'Medium', 'Hard']);


  useEffect(() => {
    try {
      const savedPlayer = localStorage.getItem('aptitudeArenaPlayer');
      const savedLeaderboard = localStorage.getItem('aptitudeArenaLeaderboard');
      
      if (savedPlayer) {
        setPlayer(JSON.parse(savedPlayer));
      }
      if (savedLeaderboard) {
        setLeaderboard(JSON.parse(savedLeaderboard));
      } else {
        setLeaderboard(INITIAL_LEADERBOARD);
      }
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
      // Reset if data is corrupted
      localStorage.removeItem('aptitudeArenaPlayer');
      localStorage.removeItem('aptitudeArenaLeaderboard');
    }
  }, []);

  const savePlayer = (updatedPlayer: Player) => {
    setPlayer(updatedPlayer);
    localStorage.setItem('aptitudeArenaPlayer', JSON.stringify(updatedPlayer));
  };
  
  const saveLeaderboard = (updatedLeaderboard: LeaderboardEntry[]) => {
    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('aptitudeArenaLeaderboard', JSON.stringify(updatedLeaderboard));
  };

  const handleStartQuiz = (name: string, difficulties: Difficulty[]) => {
    if (!player || player.name !== name) {
      const newPlayer: Player = { name, elo: 1000, league: 'Bronze' };
      savePlayer(newPlayer);
    }
    setSelectedDifficulties(difficulties);
    setGameState(GameState.Quiz);
  };

  const handleQuizComplete = useCallback((result: QuizResult) => {
    setLastResult(result);
    
    if (player) {
      const newElo = player.elo + result.eloChange;
      const updatedPlayer = { ...player, elo: newElo };
      savePlayer(updatedPlayer);
      
      const existingEntryIndex = leaderboard.findIndex(entry => entry.name === player.name);
      let updatedLeaderboard;

      if (existingEntryIndex > -1) {
          updatedLeaderboard = [...leaderboard];
          updatedLeaderboard[existingEntryIndex] = { name: player.name, elo: newElo };
      } else {
          updatedLeaderboard = [...leaderboard, { name: player.name, elo: newElo }];
      }
      
      updatedLeaderboard.sort((a, b) => b.elo - a.elo);
      saveLeaderboard(updatedLeaderboard);
    }

    setGameState(GameState.Results);
  }, [player, leaderboard]);

  const handleStartPractice = (difficulties: Difficulty[]) => {
    setSelectedDifficulties(difficulties);
    setGameState(GameState.PracticeQuiz);
  };

  const handlePracticeComplete = useCallback((result: PracticeResult) => {
    setLastPracticeResult(result);
    setGameState(GameState.PracticeResults);
  }, []);
  
  const handleComplete = (result: QuizResult | PracticeResult) => {
      if ('eloChange' in result) {
          handleQuizComplete(result);
      } else {
          handlePracticeComplete(result as PracticeResult);
      }
  };

  const handlePlayAgain = () => {
    setGameState(GameState.Quiz);
    setLastResult(null);
  };

  const handlePracticeAgain = () => {
    setGameState(GameState.PracticeQuiz);
    setLastPracticeResult(null);
  }

  const handleGoHome = () => {
    setGameState(GameState.Home);
    setLastResult(null);
    setLastPracticeResult(null);
  };

  const renderContent = () => {
    switch (gameState) {
      case GameState.Quiz:
        return player ? <QuizScreen onComplete={handleComplete} player={player} mode="competitive" difficulties={selectedDifficulties} /> : <div className="text-white">Player not found.</div>;
      case GameState.Results:
        return lastResult && player ? <ResultsScreen result={lastResult} onPlayAgain={handlePlayAgain} onGoHome={handleGoHome} /> : <div className="text-white">No results to show.</div>;
      case GameState.PracticeQuiz:
        return <QuizScreen onComplete={handleComplete} mode="practice" difficulties={selectedDifficulties} />;
      case GameState.PracticeResults:
        return lastPracticeResult ? <PracticeResultsScreen result={lastPracticeResult} onPracticeAgain={handlePracticeAgain} onGoHome={handleGoHome} /> : <div className="text-white">No results to show.</div>;
      case GameState.Home:
      default:
        return <HomeScreen onStart={handleStartQuiz} onStartPractice={handleStartPractice} player={player} leaderboard={leaderboard} leagues={leagues} />;
    }
  };

  return (
    <div className="bg-slate-900 min-h-screen text-white flex flex-col items-center justify-center p-4 selection:bg-indigo-500 selection:text-white">
      <div className="absolute top-0 left-0 w-full h-full bg-grid-slate-700/[0.2] [mask-image:linear-gradient(to_bottom,white_5%,transparent_90%)]"></div>
      <main className="w-full max-w-7xl mx-auto z-10">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;