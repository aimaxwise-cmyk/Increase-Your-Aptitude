
import { GoogleGenAI, Type } from "@google/genai";
import { Question, Difficulty } from "../types";
import { CATEGORIES, QUIZ_LENGTH } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const questionSchema = {
    type: Type.OBJECT,
    properties: {
        category: {
            type: Type.STRING,
            description: "The category of the question.",
            enum: CATEGORIES,
        },
        question: {
            type: Type.STRING,
            description: "The question text."
        },
        options: {
            type: Type.ARRAY,
            description: "An array of 4 possible answers.",
            items: { type: Type.STRING },
        },
        correctAnswerIndex: {
            type: Type.INTEGER,
            description: "The 0-based index of the correct answer in the options array."
        },
        difficulty: {
            type: Type.STRING,
            description: "The difficulty of the question.",
            enum: ['Easy', 'Medium', 'Hard']
        }
    },
    required: ['category', 'question', 'options', 'correctAnswerIndex', 'difficulty']
};

export const generateQuizQuestions = async (difficulties: Difficulty[]): Promise<Question[]> => {
  try {
    const difficultyPrompt = (difficulties.length > 0 && difficulties.length < 3)
      ? `Ensure the questions only have the following difficulties: ${difficulties.join(', ')}.`
      : 'Ensure a variety of difficulties.';

    const prompt = `Generate ${QUIZ_LENGTH} unique, high-quality aptitude test questions covering a mix of these categories: ${CATEGORIES.join(', ')}. The questions should be suitable for a competitive exam. ${difficultyPrompt}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: questionSchema,
            }
          },
          required: ['questions']
        },
        temperature: 1.0,
      },
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    if (parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return parsed.questions;
    } else {
        console.error("Invalid response structure from Gemini API:", parsed);
        throw new Error("Failed to generate valid quiz questions. The structure was incorrect.");
    }
  } catch (error) {
    console.error("Error generating quiz questions:", error);
    // You might want to return a set of fallback questions here
    throw new Error("Could not fetch questions from Gemini API.");
  }
};