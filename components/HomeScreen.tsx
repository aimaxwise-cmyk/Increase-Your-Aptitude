
import React, { useState } from 'react';
import { Player, LeaderboardEntry, League, Difficulty } from '../types';
import { playSound, SoundType } from '../services/audioService';

interface HomeScreenProps {
  onStart: (name: string, difficulties: Difficulty[]) => void;
  onStartPractice: (difficulties: Difficulty[]) => void;
  player: Player | null;
  leaderboard: LeaderboardEntry[];
  leagues: League[];
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onStart, onStartPractice, player, leaderboard, leagues }) => {
  const [name, setName] = useState(player?.name || '');
  const [showPractice, setShowPractice] = useState(false);
  const [difficulties, setDifficulties] = useState<Set<Difficulty>>(new Set(['Easy', 'Medium', 'Hard']));

  const handleDifficultyChange = (difficulty: Difficulty) => {
    const newDifficulties = new Set(difficulties);
    if (newDifficulties.has(difficulty)) {
      newDifficulties.delete(difficulty);
    } else {
      newDifficulties.add(difficulty);
    }
    setDifficulties(newDifficulties);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && difficulties.size > 0) {
      playSound(SoundType.Start);
      onStart(name.trim(), Array.from(difficulties));
    }
  };
  
  const handleTogglePractice = () => {
      playSound(SoundType.Click);
      setShowPractice(!showPractice);
  }

  const handleStartPracticeClick = () => {
    if (difficulties.size > 0) {
      playSound(SoundType.Start);
      onStartPractice(Array.from(difficulties));
    }
  }

  const currentLeague = player ? leagues.find(l => player.elo >= parseInt(l.eloRange.split('-')[0]) && (l.eloRange.split('-')[1] ? player.elo <= parseInt(l.eloRange.split('-')[1]) : true)) : leagues[0];
  const isStartDisabled = !name.trim() || difficulties.size === 0;

  return (
    <div className="container mx-auto p-4 text-center animate-fadeIn">
      <header className="mb-8">
        <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400 mb-2">
          Aptitude Arena
        </h1>
        <p className="text-slate-400 text-lg">The Ultimate Brain Battle</p>
      </header>
      
      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Left Column: Game Start & Player Info */}
        <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700 shadow-lg flex flex-col items-center">
            <h2 className="text-3xl font-semibold mb-4 text-cyan-300">Competitive Mode</h2>
            <p className="text-slate-400 mb-6 max-w-sm">Enter your name, challenge an opponent, and climb the ranks in an epic Brain Battle!</p>
            <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter Your Name"
                className="w-full px-4 py-3 bg-slate-900 border-2 border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              />

              <div className="w-full max-w-sm">
                <label className="text-slate-400 mb-2 block text-left text-sm font-medium">Select Difficulty:</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => handleDifficultyChange(d)}
                      className={`px-2 py-2 text-sm font-bold rounded-lg transition-all border-2 ${
                        difficulties.has(d)
                          ? 'bg-cyan-500 border-cyan-400 text-white'
                          : 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600 hover:border-slate-500'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isStartDisabled}
                className="w-full px-4 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-all transform hover:scale-105"
              >
                Start the Quiz
              </button>
            </form>

            {player && (
              <div className="mt-8 text-left w-full max-w-sm p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                <p className="text-lg">Welcome back, <span className="font-bold text-cyan-400">{player.name}</span></p>
                <p>Elo Rating: <span className="font-semibold text-yellow-400">{player.elo}</span></p>
                <p>League: <span className={`font-semibold ${currentLeague?.color}`}>{currentLeague?.name} {currentLeague?.icon}</span></p>
              </div>
            )}
        </div>

        {/* Right Column: Leaderboard and Leagues */}
        <div className="flex flex-col gap-8">
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <h3 className="text-2xl font-semibold mb-4 text-cyan-300">Global Leaderboard</h3>
                <ul className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {leaderboard.map((entry, index) => (
                    <li key={index} className={`flex justify-between items-center p-3 rounded-lg ${entry.name === player?.name ? 'bg-indigo-600/50' : 'bg-slate-700/50'}`}>
                    <span className="font-medium text-slate-300">
                        <span className="w-6 inline-block">{index + 1}.</span> {entry.name}
                    </span>
                    <span className="font-bold text-yellow-400">{entry.elo}</span>
                    </li>
                ))}
                </ul>
            </div>
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <h3 className="text-2xl font-semibold mb-4 text-cyan-300">Leagues</h3>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                  {leagues.map(league => (
                    <div key={league.name} className={`text-center p-3 rounded-lg ${league.name === currentLeague?.name ? 'bg-indigo-600/50' : 'bg-slate-700/50'}`}>
                      <span className={`text-3xl ${league.color}`}>{league.icon}</span>
                      <p className={`font-bold ${league.color}`}>{league.name}</p>
                      <p className="text-xs text-slate-400">{league.eloRange}</p>
                    </div>
                  ))}
                </div>
            </div>
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <div className="cursor-pointer" onClick={handleTogglePractice}>
                  <h3 className="text-2xl font-semibold text-cyan-300">Practice Mode</h3>
                </div>
                {showPractice && (
                  <div className="mt-4 animate-fadeIn">
                    <p className="text-slate-400 mb-4">Practice mode is a great way to warm up! Here you can answer questions from all categories without the pressure of a timer or Elo rating changes. Sharpen your skills before the next Brain Battle!</p>
                    <button 
                      onClick={handleStartPracticeClick} 
                      disabled={difficulties.size === 0}
                      className="px-6 py-2 bg-cyan-600 text-white font-bold rounded-lg hover:bg-cyan-500 transition-all transform hover:scale-105 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed"
                    >
                      Start Practice
                    </button>
                  </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;