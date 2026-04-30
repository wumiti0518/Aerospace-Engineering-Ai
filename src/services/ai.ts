import { GoogleGenAI, Type } from '@google/genai';
import type { Flashcard } from '../types';
import { COURSE_LIST } from '../types';

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY as string 
});

const flashcardSchema = {
  type: Type.OBJECT,
  properties: {
    flashcards: {
      type: Type.ARRAY,
      description: "A list of exam flashcards generated from the provided text.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "A unique identifier for the flashcard (e.g., uuid)" },
          subject: { type: Type.STRING, description: `The specific course name. MUST be one of: ${COURSE_LIST.join(', ')}` },
          type: { type: Type.STRING, description: "Question type. Must be one of: 'mcq', 'theory', 'calculation'" },
          question: { type: Type.STRING, description: "The question text itself, using markdown and LaTeX for math." },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "If it's an 'mcq', provide 4 options. Otherwise leave empty.",
          },
          answer: { type: Type.STRING, description: "The correct answer or a concise summary of the correct solution." },
          explanation_en: { type: Type.STRING, description: "Detailed English explanation of the theory or concept behind the answer." },
          explanation_cn: { type: Type.STRING, description: "Detailed Chinese (中文) explanation of the theory or concept behind the answer." },
          steps: { type: Type.STRING, description: "Step-by-step breakdown of how to solve the problem (especially for calculations). Use Markdown and LaTeX. Provide it bilingually or in Chinese. If not applicable, leave empty." }
        },
        required: ["id", "subject", "type", "question", "answer", "explanation_en", "explanation_cn"]
      }
    }
  },
  required: ["flashcards"]
};

export interface FileData {
  mimeType: string;
  data: string; // Base64
}

export async function generateFlashcards(params: { text?: string; files?: FileData[] }): Promise<Flashcard[]> {
  const prompt = `
You are an expert professor in Aerospace Engineering (航空航天工程).
I am providing you with materials from past master's degree exam papers.
Please extract all the questions and convert them into a structured flashcard format.

IMPORTANT LANGUAGE INSTRUCTIONS:
- You must automatically detect the language of the uploaded content.
- REGARDLESS of the original language (e.g., Italian, French, etc.), you MUST translate EVERYTHING (questions, options, answers) into ENGLISH. Do not keep the original language for the question text.
- For the English explanation (explanation_en), use English mainly. However, for any professional or technical terminology used in this explanation, you MUST append its Chinese translation in parentheses immediately after the word (e.g., "boundary layer (边界层)", "aerodynamics (空气动力学)", "lift coefficient (升力系数)").
- Provide the full Chinese translation of the explanation in explanation_cn.

Categorize each question by its specific course name. It MUST exactly match one of the following courses:
${COURSE_LIST.map(c => `- ${c}`).join('\n')}

Classify the question type correctly ('mcq', 'theory', 'calculation').
For 'mcq' (Multiple Choice Questions), extract the options.
For each question, provide:
1. A concise answer (in English).
2. A detailed English explanation (explanation_en) with technical terms translated to Chinese in parentheses.
3. A detailed Chinese explanation (explanation_cn - 中文解释).
4. A step-by-step breakdown (steps) detailing how to derive the answer or solve the calculation, using Markdown and LaTeX (e.g., $$E = mc^2$$) for mathematical formulas.
`;

  const contents: any[] = [];
  
  if (params.files && params.files.length > 0) {
    for (const file of params.files) {
      contents.push({
        inlineData: {
          mimeType: file.mimeType,
          data: file.data
        }
      });
    }
  }

  if (params.text && params.text.trim().length > 0) {
    contents.push({ text: `Here is the provided text:\n"""\n${params.text}\n"""` });
  }

  contents.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: flashcardSchema as any,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI");
    }

    const data = JSON.parse(text);
    return data.flashcards as Flashcard[];
  } catch (error) {
    console.error("AI Generation failed:", error);
    throw error;
  }
}
