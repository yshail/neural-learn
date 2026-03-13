import fs from 'fs';
import pdfParse from 'pdf-parse';
import { redis } from '../config/redis';

const CACHE_TTL = 3600; // 1 hour

export async function extractPdfText(filePath: string, pdfId: string): Promise<string> {
  const cacheKey = `pdf:text:${pdfId}`;

  const cached = await redis.get(cacheKey);
  if (cached) return cached;

  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  let text = data.text.trim();

  // Truncate to fit model context window (~4k tokens ≈ ~6k chars conservatively)
  // Leave room for system prompt, conversation history, and response
  const maxChars = parseInt(process.env.PDF_MAX_CHARS || '5000', 10);
  if (text.length > maxChars) {
    text = text.substring(0, maxChars) + '\n\n[... content truncated. Showing first portion of the document ...]';
  }

  await redis.setex(cacheKey, CACHE_TTL, text);
  return text;
}
