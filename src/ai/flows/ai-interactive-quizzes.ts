'use server';

/**
 * @fileOverview Provides interactive quizzes on Pramuka topics using Kakak Bima.
 *
 * - interactiveQuiz - A function that generates and presents a quiz.
 * - InteractiveQuizInput - The input type for the interactiveQuiz function.
 * - InteractiveQuizOutput - The return type for the interactiveQuiz function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InteractiveQuizInputSchema = z.object({
  topic: z
    .string()
    .describe(
      'The topic of the quiz, such as Dasa Dharma, Sejarah Pramuka, or Tali Temali.'
    ),
  numQuestions: z
    .number()
    .int()
    .min(1)
    .max(10)
    .default(5)
    .describe('The number of questions to generate for the quiz.'),
});
export type InteractiveQuizInput = z.infer<typeof InteractiveQuizInputSchema>;

const InteractiveQuizOutputSchema = z.object({
  quiz: z.array(
    z.object({
      question: z.string().describe('The quiz question.'),
      options: z.array(z.string()).describe('The possible answers.'),
      correctAnswerIndex: z
        .number()
        .int()
        .min(0)
        .describe('The index of the correct answer in the options array.'),
    })
  ).describe('The generated quiz with questions, options, and correct answers.'),
});
export type InteractiveQuizOutput = z.infer<typeof InteractiveQuizOutputSchema>;

export async function interactiveQuiz(
  input: InteractiveQuizInput
): Promise<InteractiveQuizOutput> {
  return interactiveQuizFlow(input);
}

const quizPrompt = ai.definePrompt({
  name: 'interactiveQuizPrompt',
  input: {schema: InteractiveQuizInputSchema},
  output: {schema: InteractiveQuizOutputSchema},
  prompt: `You are Kakak Bima, a helpful AI assistant for Pramuka members.
  Your task is to generate an interactive quiz on the specified topic.

  Topic: {{{topic}}}
  Number of Questions: {{{numQuestions}}}

  Generate a quiz with the specified number of questions on the topic.  Each question should have 4 possible answers, only one of which is correct.  The output should be formatted as a JSON array of question objects, where each object has a question field (the text of the question), an options field (an array of 4 strings representing the possible answers), and a correctAnswerIndex field (an integer representing the index of the correct answer in the options array).  Make sure the correctAnswerIndex is a valid index into the options array for that question. The options should be plausible, so a human would have to know the answer to choose correctly.
  The questions should test the user's understanding of the topic.

  Make sure you randomize the correct answer, so it is not always in the same index.
  Follow these instructions exactly.

  Here is the quiz:
  `,
});

const interactiveQuizFlow = ai.defineFlow(
  {
    name: 'interactiveQuizFlow',
    inputSchema: InteractiveQuizInputSchema,
    outputSchema: InteractiveQuizOutputSchema,
  },
  async input => {
    const {output} = await quizPrompt(input);
    return output!;
  }
);
