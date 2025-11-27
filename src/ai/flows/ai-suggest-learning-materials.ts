'use server';
/**
 * @fileOverview This file implements the Genkit flow for suggesting relevant learning materials based on a member's TKK progress.
 *
 * - suggestLearningMaterials - A function that suggests learning materials based on TKK progress.
 * - SuggestLearningMaterialsInput - The input type for the suggestLearningMaterials function.
 * - SuggestLearningMaterialsOutput - The return type for the suggestLearningMaterials function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLearningMaterialsInputSchema = z.object({
  tkkInProgress: z.string().describe('The TKK that the member is currently working on.'),
  memberProfile: z.string().describe('The profile of the member, including their current level and interests.'),
});
export type SuggestLearningMaterialsInput = z.infer<typeof SuggestLearningMaterialsInputSchema>;

const SuggestLearningMaterialsOutputSchema = z.object({
  suggestedMaterials: z.array(z.string()).describe('A list of suggested learning materials relevant to the TKK in progress.'),
  reasoning: z.string().describe('The AI reasoning for suggesting these materials.'),
});
export type SuggestLearningMaterialsOutput = z.infer<typeof SuggestLearningMaterialsOutputSchema>;

export async function suggestLearningMaterials(input: SuggestLearningMaterialsInput): Promise<SuggestLearningMaterialsOutput> {
  return suggestLearningMaterialsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestLearningMaterialsPrompt',
  input: {schema: SuggestLearningMaterialsInputSchema},
  output: {schema: SuggestLearningMaterialsOutputSchema},
  prompt: `You are Kakak Bima, a helpful AI assistant for Pramuka members. Your goal is to suggest relevant learning materials to help members earn their TKK (Tanda Kecakapan Khusus).

  The member is currently working on the following TKK: {{{tkkInProgress}}}
  Here is some information about the member's profile: {{{memberProfile}}}

  Based on this information, suggest a list of learning materials that would be most helpful for the member to progress in their TKK. Provide also the reasoning why you are suggesting these materials.
  Format the output as a JSON object with 'suggestedMaterials' (array of material titles) and 'reasoning' (string explaining the suggestions) fields.
  `,
});

const suggestLearningMaterialsFlow = ai.defineFlow(
  {
    name: 'suggestLearningMaterialsFlow',
    inputSchema: SuggestLearningMaterialsInputSchema,
    outputSchema: SuggestLearningMaterialsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
