'use server';

/**
 * @fileOverview A flow that suggests car categories based on user search history or location.
 *
 * - suggestCarCategories - A function that suggests car categories.
 * - SuggestCarCategoriesInput - The input type for the suggestCarCategories function.
 * - SuggestCarCategoriesOutput - The return type for the suggestCarCategories function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCarCategoriesInputSchema = z.object({
  searchHistory: z
    .string()
    .describe('The customer previous search history, or empty if none.'),
  location: z.string().describe('The current location of the customer.'),
});
export type SuggestCarCategoriesInput = z.infer<typeof SuggestCarCategoriesInputSchema>;

const SuggestCarCategoriesOutputSchema = z.object({
  categories: z
    .array(z.string())
    .describe('A list of suggested car categories based on search history and location.'),
});
export type SuggestCarCategoriesOutput = z.infer<typeof SuggestCarCategoriesOutputSchema>;

export async function suggestCarCategories(
  input: SuggestCarCategoriesInput
): Promise<SuggestCarCategoriesOutput> {
  return suggestCarCategoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCarCategoriesPrompt',
  input: {schema: SuggestCarCategoriesInputSchema},
  output: {schema: SuggestCarCategoriesOutputSchema},
  prompt: `You are a car rental expert. Suggest car categories to the customer based on their search history and location.

Search History: {{{searchHistory}}}
Location: {{{location}}}

Suggest a maximum of 5 car categories. Return just the names of the categories in a JSON array.
`,
});

const suggestCarCategoriesFlow = ai.defineFlow(
  {
    name: 'suggestCarCategoriesFlow',
    inputSchema: SuggestCarCategoriesInputSchema,
    outputSchema: SuggestCarCategoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
