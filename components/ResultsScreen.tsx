import React from 'react';
import { QuizResult } from '../types';
import { playSound, SoundType } from '../services/audioService';


interface ResultsScreenProps {
  result: QuizResult;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ result, onPlayAgain, onGoHome }) => {
  const { score, opponent, eloChange, win } = result;
  
  const handlePlayAgainClick = () => {
      playSound(SoundType.Click);
      onPlayAgain();
  }
  
  const handleGoHomeClick = () => {
      playSound(SoundType.Click);
      onGoHome();
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 text-center animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-800/50 rounded-2xl border border-slate-700 shadow-2xl p-8">
        <h1 className={`text-5xl font-bold mb-4 ${win ? 'text-green-400' : 'text-red-400'}`}>
          {win ? 'You Won!' : 'You Lost'}
        </h1>
        <p className="text-slate-400 text-lg mb-8">The Brain Battle has concluded.</p>

        <div className="flex justify-around items-center mb-8 bg-slate-900/50 p-6 rounded-xl">
          {/* Player Score */}
          <div className="flex flex-col items-center">
            <p className="text-xl text-cyan-300">Your Score</p>
            <p className="text-6xl font-bold text-white">{score}</p>
          </div>
          <p className="text-4xl font-light text-slate-500">vs</p>
          {/* Opponent Score */}
          <div className="flex flex-col items-center">
            <p className="text-xl text-rose-400">{opponent.name}'s Score</p>
            <p className="text-6xl font-bold text-white">{opponent.score}</p>
          </div>
        </div>

        <div className="bg-slate-700/50 p-6 rounded-xl mb-8">
            <h2 className="text-2xl font-semibold text-slate-200 mb-2">Battle Summary</h2>
            <div className="flex justify-center gap-8 text-lg">
                <p>Correct Answers: <span className="font-bold text-green-400">{result.correctAnswers}/{result.totalQuestions}</span></p>
                <p>Time Taken: <span className="font-bold text-yellow-400">{result.time}s</span></p>
            </div>
            <div className="mt-4">
                <p className="text-2xl">Elo Rating Change: 
                    <span className={`font-bold ml-2 ${eloChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {eloChange >= 0 ? `+${eloChange}` : eloChange}
                    </span>
                </p>
            </div>
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={handlePlayAgainClick}
            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-all transform hover:scale-105"
          >
            Play Again
          </button>
          <button
            onClick={handleGoHomeClick}
            className="px-8 py-3 bg-slate-600 text-white font-bold rounded-lg hover:bg-slate-500 transition-all transform hover:scale-105"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsScreen;
