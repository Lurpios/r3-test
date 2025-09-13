'use server';

/**
 * @fileOverview Blacklist warning flow.
 *
 * - checkBlacklist - Checks if a client is blacklisted at a venue.
 * - CheckBlacklistInput - The input type for the checkBlacklist function.
 * - CheckBlacklistOutput - The return type for the checkBlacklist function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CheckBlacklistInputSchema = z.object({
  clientId: z.string().describe('The ID of the client.'),
  supplierId: z.string().describe('The ID of the supplier.'),
});
export type CheckBlacklistInput = z.infer<typeof CheckBlacklistInputSchema>;

const CheckBlacklistOutputSchema = z.object({
  isBlacklisted: z.boolean().describe('Whether the client is blacklisted at the supplier.'),
  reason: z.string().optional().describe('The reason for the blacklist, if any.'),
});
export type CheckBlacklistOutput = z.infer<typeof CheckBlacklistOutputSchema>;

export async function checkBlacklist(input: CheckBlacklistInput): Promise<CheckBlacklistOutput> {
  return checkBlacklistFlow(input);
}

const prompt = ai.definePrompt({
  name: 'checkBlacklistPrompt',
  input: {schema: CheckBlacklistInputSchema},
  output: {schema: CheckBlacklistOutputSchema},
  prompt: `You are an AI assistant helping to determine if a client is blacklisted at a particular venue.

  Determine if the client with ID {{clientId}} is blacklisted at the supplier with ID {{supplierId}}.

  Return whether the client is blacklisted and the reason, if any.
  `,
});

const checkBlacklistFlow = ai.defineFlow(
  {
    name: 'checkBlacklistFlow',
    inputSchema: CheckBlacklistInputSchema,
    outputSchema: CheckBlacklistOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
