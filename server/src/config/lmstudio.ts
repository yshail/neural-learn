import OpenAI from 'openai';
import { env } from './env';

export const lmstudio = new OpenAI({
  baseURL: env.lmstudioUrl,
  apiKey: 'lm-studio',
});
