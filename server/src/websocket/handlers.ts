import { WebSocket } from 'ws';
import { Pdf } from '../models/Pdf';
import { Chat } from '../models/Chat';
import { extractPdfText } from '../services/pdfService';
import { streamAIResponse } from '../services/aiService';

interface AskPayload {
  type: 'ask';
  pdfId: string;
  message: string;
  selectedText?: string;
  pageNumber?: number;
}

export async function handleAsk(ws: WebSocket, userId: string, payload: AskPayload) {
  const { pdfId, message, selectedText, pageNumber } = payload;

  try {
    const pdf = await Pdf.findOne({ _id: pdfId, userId });
    if (!pdf) {
      ws.send(JSON.stringify({ type: 'error', message: 'PDF not found' }));
      return;
    }

    // Get or create chat
    let chat = await Chat.findOne({ pdfId, userId });
    if (!chat) {
      chat = await Chat.create({ pdfId, userId, messages: [] });
    }

    // Save user message
    chat.messages.push({ role: 'user', content: message, timestamp: new Date() });
    await chat.save();

    // Extract PDF text
    const pdfText = await extractPdfText(pdf.filePath, pdfId);

    // Build the user message with selected text context
    let contextualMessage = message;
    if (selectedText) {
      contextualMessage = `[The user has selected this specific text from page ${pageNumber || '?'} of the PDF:\n"${selectedText}"]\n\nUser's question: ${message}`;
    }

    // Build conversation history (last 10 messages for context)
    const history = chat.messages.slice(-11, -1).map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    // Stream response
    ws.send(JSON.stringify({ type: 'stream_start' }));

    let fullResponse = '';
    for await (const chunk of streamAIResponse(pdfText, history, contextualMessage)) {
      fullResponse += chunk;
      ws.send(JSON.stringify({ type: 'stream_chunk', content: chunk }));
    }

    // Save assistant message
    chat.messages.push({ role: 'assistant', content: fullResponse, timestamp: new Date() });
    await chat.save();

    ws.send(JSON.stringify({ type: 'stream_end' }));
  } catch (error: any) {
    console.error('AI chat error:', error);
    ws.send(JSON.stringify({
      type: 'error',
      message: error.message?.includes('ECONNREFUSED')
        ? 'LM Studio is not running. Please start it and load a model.'
        : 'Failed to generate response',
    }));
  }
}
