import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { redis } from '../config/redis';
import authRoutes from './auth';
import pdfRoutes from './pdf';
import chatRoutes from './chat';

const router = Router();

router.get('/health', async (_req: Request, res: Response) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  const redisStatus = redis.status === 'ready' ? 'connected' : 'disconnected';

  res.json({
    status: 'ok',
    mongo: mongoStatus,
    redis: redisStatus,
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/pdfs', pdfRoutes);
router.use('/chats', chatRoutes);

export default router;
