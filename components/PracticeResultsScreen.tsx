
import React from 'react';
import { PracticeResult } from '../types';
import { playSound, SoundType } from '../services/audioService';

interface PracticeResultsScreenProps {
  result: PracticeResult;
  onPracticeAgain: () => void;
  onGoHome: () => void;
}

const PracticeResultsScreen: React.FC<PracticeResultsScreenProps> = ({ result, onPracticeAgain, onGoHome }) => {
  
  const handlePracticeAgainClick = () => {
      playSound(SoundType.Click);
      onPracticeAgain();
  }
  
  const handleGoHomeClick = () => {
      playSound(SoundType.Click);
      onGoHome();
  }

  const { correctAnswers, totalQuestions } = result;
  const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
  
  let feedbackColor = "text-yellow-400";
  if (accuracy > 80) feedbackColor = "text-green-400";
  else if (accuracy < 40) feedbackColor = "text-red-400";


  return (
    <div className="flex flex-col items-center justify-center p-4 text-center animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-800/50 rounded-2xl border border-slate-700 shadow-2xl p-8">
        <h1 className="text-5xl font-bold mb-4 text-cyan-300">
          Practice Complete
        </h1>
        <p className="text-slate-400 text-lg mb-8">Well done! Every round makes you stronger.</p>

        <div className="bg-slate-900/50 p-6 rounded-xl mb-8">
            <h2 className="text-2xl font-semibold text-slate-200 mb-2">Your Performance</h2>
            <p className={`text-6xl font-bold my-4 ${feedbackColor}`}>{correctAnswers} <span className="text-4xl text-slate-400">/ {totalQuestions}</span></p>
            <p className="text-xl text-slate-300">You answered {correctAnswers} questions correctly.</p>
        </div>
        
        <div className="flex justify-center gap-4">
          <button
            onClick={handlePracticeAgainClick}
            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-all transform hover:scale-105"
          >
            Practice Again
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

export default PracticeResultsScreen;