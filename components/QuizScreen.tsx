
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Question, Player, QuizResult, PracticeResult, AnswerState, Difficulty } from '../types';
import { generateQuizQuestions } from '../services/geminiService';
import { getOpponent, calculateScore, calculateEloChange } from '../services/gameService';
import { playSound, SoundType } from '../services/audioService';
import { QUIZ_LENGTH } from '../constants';
import * as LoaderSpinner from 'react-loader-spinner';

interface QuizScreenProps {
  mode: 'competitive' | 'practice';
  player?: Player;
  onComplete: (result: QuizResult | PracticeResult) => void;
  difficulties: Difficulty[];
}

const QuizScreen: React.FC<QuizScreenProps> = ({ mode, player, onComplete, difficulties }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(QUIZ_LENGTH).fill(null));
  const [timer, setTimer] = useState(0);
  const [answerState, setAnswerState] = useState<AnswerState>(AnswerState.UNANSWERED);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedQuestions = await generateQuizQuestions(difficulties);
      setQuestions(fetchedQuestions);
    } catch (e) {
      setError("Failed to load questions. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [difficulties]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    if (mode === 'competitive' && !loading && questions.length > 0) {
      timerRef.current = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, questions, mode]);

  const handleAnswer = (optionIndex: number) => {
    if (answerState !== AnswerState.UNANSWERED) return;

    setSelectedOption(optionIndex);
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);

    const isCorrect = optionIndex === questions[currentQuestionIndex].correctAnswerIndex;
    setAnswerState(isCorrect ? AnswerState.CORRECT : AnswerState.INCORRECT);
    
    if (isCorrect) {
      playSound(SoundType.Correct);
    } else {
      playSound(SoundType.Incorrect);
    }

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setAnswerState(AnswerState.UNANSWERED);
        setSelectedOption(null);
      } else {
        if (timerRef.current) clearInterval(timerRef.current);
        finishQuiz(newAnswers);
      }
    }, 1200);
  };
  
  const finishQuiz = (finalAnswers: (number | null)[]) => {
      const correctCount = finalAnswers.reduce((count, answer, index) => {
          if (questions[index] && answer === questions[index].correctAnswerIndex) {
              return count + 1;
          }
          return count;
      }, 0);
      
      if (mode === 'competitive' && player) {
        const playerScore = calculateScore(correctCount, timer, questions.length);
        const opponent = getOpponent(player);
        const win = playerScore > opponent.score;
        const eloChange = calculateEloChange(player.elo, opponent.elo, win);

        const result: QuizResult = {
            score: playerScore,
            time: timer,
            correctAnswers: correctCount,
            totalQuestions: questions.length,
            eloChange,
            opponent,
            win,
        };
        onComplete(result);
      } else { // Practice mode
        const result: PracticeResult = {
          correctAnswers: correctCount,
          totalQuestions: questions.length,
        };
        onComplete(result);
      }
  };

  if (loading) {
    // Handle UMD module from CDN which often places exports on the 'default' property of a namespace import.
    const Dna = (LoaderSpinner as any).default?.Dna || LoaderSpinner.Dna;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        { Dna ? (
            <Dna visible={true} height="120" width="120" ariaLabel="loading" />
        ) : (
            <p className="text-xl text-slate-400">Loading...</p>
        )}
        <p className="text-xl mt-4 text-slate-300 animate-pulse">Generating your Brain Battle...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-400 text-2xl">{error}</div>;
  }

  if (questions.length === 0) {
    return <div className="text-center text-xl">No questions available.</div>;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8 bg-slate-800/50 rounded-2xl border border-slate-700 shadow-2xl animate-fadeIn">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2 text-slate-300">
          <p>Question {currentQuestionIndex + 1} / {questions.length}</p>
          {mode === 'competitive' && <p>Time: <span className="font-semibold text-cyan-300">{timer}s</span></p>}
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2.5">
          <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
        </div>
      </div>
      
      <div>
        <p className="text-sm text-indigo-300 font-medium mb-2">{currentQuestion.category}</p>
        <h2 className="text-2xl md:text-3xl font-semibold mb-8 text-slate-100 min-h-[80px]">{currentQuestion.question}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedOption === index;
            const isCorrect = currentQuestion.correctAnswerIndex === index;

            let buttonClass = "bg-slate-700 hover:bg-slate-600";
            if (answerState !== AnswerState.UNANSWERED) {
              if (isCorrect) {
                buttonClass = "bg-green-500/80 scale-105 ring-2 ring-green-300";
              } else if (isSelected && !isCorrect) {
                buttonClass = "bg-red-500/80";
              } else {
                 buttonClass = "bg-slate-700 opacity-50";
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                disabled={answerState !== AnswerState.UNANSWERED}
                className={`p-4 rounded-lg text-left text-lg w-full transition-all duration-300 transform ${buttonClass} disabled:cursor-not-allowed`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuizScreen;