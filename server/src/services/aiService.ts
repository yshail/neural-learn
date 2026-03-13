import { lmstudio } from '../config/lmstudio';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function* streamAIResponse(
  pdfText: string,
  conversationHistory: Message[],
  userMessage: string
): AsyncGenerator<string> {
  const systemPrompt = `You are NeuralLearn, an intelligent study assistant. You help students understand their study materials by answering questions about the provided PDF content. Be clear, accurate, and educational in your responses. If the answer isn't in the provided text, say so.

Here is the PDF content:
---
${pdfText}
---`;

  const messages: Message[] = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory,
    { role: 'user', content: userMessage },
  ];

  const stream = await lmstudio.chat.completions.create({
    model: 'local-model',
    messages,
    stream: true,
    temperature: 0.7,
    max_tokens: 2048,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) yield content;
  }
}
