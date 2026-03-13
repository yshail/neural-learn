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

  // Truncate to ~32k chars for context window
  if (text.length > 32000) {
    text = text.substring(0, 32000) + '\n\n[... content truncated ...]';
  }

  await redis.setex(cacheKey, CACHE_TTL, text);
  return text;
}
