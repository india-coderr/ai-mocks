import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';

// Initialize the Google Gen AI client with your API key from .env.local
export const ai = new GoogleGenAI({
    apiKey: apiKey,
});

// Generation configuration for gemini-4-hydrogen
export const generationConfig = {
    max_output_tokens: 65536,
    thinking_level: 'high',
};


export const chatSession = {
    sendMessage: async (input) => {
        const interaction = await ai.interactions.create({
            model: 'models/gemini-3.5-flash-lite',
            input: input,
            generation_config: generationConfig,
        });

        return {
            response: {
                text: () => interaction.output_text,
            },
            output_text: interaction.output_text,
        };
    },
};

/**
 * Main execution function
 */
export async function main(input = 'INSERT_INPUT_HERE') {
    const interaction = await ai.interactions.create({
        model: 'models/gemini-3.5-flash-lite',
        input: input,
        generation_config: generationConfig,
    });

    if (interaction.output_text) {
        console.log(interaction.output_text);
    }

    return interaction.output_text;
}

export default ai;
