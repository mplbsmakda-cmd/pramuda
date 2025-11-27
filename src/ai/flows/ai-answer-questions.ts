'use server';

/**
 * @fileOverview This file defines a Genkit flow for answering questions about Pramuka.
 *
 * - aiAnswerQuestions - A function that handles answering questions about Pramuka.
 * - AIAnswerQuestionsInput - The input type for the aiAnswerQuestions function.
 * - AIAnswerQuestionsOutput - The return type for the aiAnswerQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIAnswerQuestionsInputSchema = z.object({
  question: z.string().describe('The question to answer about Pramuka.'),
});
export type AIAnswerQuestionsInput = z.infer<typeof AIAnswerQuestionsInputSchema>;

const AIAnswerQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about Pramuka.'),
});
export type AIAnswerQuestionsOutput = z.infer<typeof AIAnswerQuestionsOutputSchema>;

export async function aiAnswerQuestions(input: AIAnswerQuestionsInput): Promise<AIAnswerQuestionsOutput> {
  return aiAnswerQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiAnswerQuestionsPrompt',
  input: {schema: AIAnswerQuestionsInputSchema},
  output: {schema: AIAnswerQuestionsOutputSchema},
  prompt: `You are Kakak Bima, a helpful AI assistant for Pramuka members. Answer the following question about Pramuka:\n\nQuestion: {{{question}}}`,
});

const aiAnswerQuestionsFlow = ai.defineFlow(
  {
    name: 'aiAnswerQuestionsFlow',
    inputSchema: AIAnswerQuestionsInputSchema,
    outputSchema: AIAnswerQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
