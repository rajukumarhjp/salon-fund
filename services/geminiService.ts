import { GoogleGenAI } from "@google/genai";
import { Transaction } from '../types';

declare const process: {
  env: {
    API_KEY: string;
  }
};

const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | null = null;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will be disabled.");
} else {
  ai = new GoogleGenAI({ apiKey: API_KEY });
}

export const predictRevenue = async (transactions: Transaction[], currencySymbol: string): Promise<string> => {
  if (!ai) {
    return "AI features are disabled. Please configure your API key.";
  }
  
  const model = 'gemini-2.5-flash';

  const historicalData = transactions
    .filter(t => t.type === 'income')
    .map(t => ({
      date: t.date.toISOString().split('T')[0],
      amount: t.amount,
      description: t.description,
    }))
    .slice(-50); // Use last 50 transactions for context

  const prompt = `
    Based on the following salon income data from the last few months, provide a revenue prediction for the next month.
    The currency is ${currencySymbol}.
    Analyze trends, seasonality (if any), and provide a brief justification for your prediction.
    The output should be a short, easy-to-read paragraph.

    Historical Income Data:
    ${JSON.stringify(historicalData, null, 2)}

    Prediction for next month:
  `;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return 'An error occurred while generating the AI prediction. Please check the console for details.';
  }
};
