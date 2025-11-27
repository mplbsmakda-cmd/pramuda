'use server';
import {
  aiAnswerQuestions,
  AIAnswerQuestionsInput,
} from '@/ai/flows/ai-answer-questions';
import {
  suggestLearningMaterials,
  SuggestLearningMaterialsInput,
} from '@/ai/flows/ai-suggest-learning-materials';
import {
  interactiveQuiz,
  InteractiveQuizInput,
} from '@/ai/flows/ai-interactive-quizzes';

export async function handleQuestion(input: AIAnswerQuestionsInput) {
  try {
    const result = await aiAnswerQuestions(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to get an answer from AI.' };
  }
}

export async function handleSuggestions(input: SuggestLearningMaterialsInput) {
  try {
    const result = await suggestLearningMaterials(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to get suggestions from AI.' };
  }
}

export async function handleQuiz(input: InteractiveQuizInput) {
  try {
    const result = await interactiveQuiz(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    return { success: false, error: 'Failed to generate quiz.' };
  }
}
