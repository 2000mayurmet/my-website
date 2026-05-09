'use server';

/**
 * @fileOverview This file defines a Genkit flow to generate a compelling car description based on its features and specifications.
 *
 * - generateCarDescription - A function that generates a car description.
 * - GenerateCarDescriptionInput - The input type for the generateCarDescription function.
 * - GenerateCarDescriptionOutput - The return type for the generateCarDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCarDescriptionInputSchema = z.object({
  make: z.string().describe('The make of the car (e.g., Toyota, Honda).'),
  model: z.string().describe('The model of the car (e.g., Camry, Civic).'),
  year: z.number().describe('The year the car was manufactured.'),
  mileage: z.number().describe('The mileage of the car in miles.'),
  bodyType: z.string().describe('The body type of the car (e.g., Sedan, SUV, Truck).'),
  transmission: z.string().describe('The transmission type of the car (e.g., Automatic, Manual).'),
  engine: z.string().describe('The engine type of the car (e.g., 4-cylinder, V6, V8).'),
  features: z.array(z.string()).describe('An array of notable features of the car (e.g., Leather Seats, Sunroof, Navigation System).'),
  condition: z.string().describe('The condition of the car (e.g., Excellent, Good, Fair).'),
});
export type GenerateCarDescriptionInput = z.infer<typeof GenerateCarDescriptionInputSchema>;

const GenerateCarDescriptionOutputSchema = z.object({
  description: z.string().describe('A compelling description of the car.'),
});
export type GenerateCarDescriptionOutput = z.infer<typeof GenerateCarDescriptionOutputSchema>;

export async function generateCarDescription(input: GenerateCarDescriptionInput): Promise<GenerateCarDescriptionOutput> {
  return generateCarDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCarDescriptionPrompt',
  input: {schema: GenerateCarDescriptionInputSchema},
  output: {schema: GenerateCarDescriptionOutputSchema},
  prompt: `You are an expert car salesperson. Generate a compelling description for the following car, highlighting its best features and condition.

Make: {{make}}
Model: {{model}}
Year: {{year}}
Mileage: {{mileage}}
Body Type: {{bodyType}}
Transmission: {{transmission}}
Engine: {{engine}}
Features: {{#each features}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Condition: {{condition}}

Description:`,
});

const generateCarDescriptionFlow = ai.defineFlow(
  {
    name: 'generateCarDescriptionFlow',
    inputSchema: GenerateCarDescriptionInputSchema,
    outputSchema: GenerateCarDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
