import { Router, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { Chat } from '../models/Chat';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { pdfId } = req.body;
    if (!pdfId) {
      res.status(400).json({ message: 'pdfId is required' });
      return;
    }

    let chat = await Chat.findOne({ pdfId, userId: req.user!.id });
    if (!chat) {
      chat = await Chat.create({ pdfId, userId: req.user!.id, messages: [] });
    }

    res.json({ chat });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create/get chat' });
  }
});

router.get('/:pdfId', async (req: AuthRequest, res: Response) => {
  try {
    const chat = await Chat.findOne({ pdfId: req.params.pdfId, userId: req.user!.id });
    if (!chat) {
      res.json({ chat: null, messages: [] });
      return;
    }
    res.json({ chat, messages: chat.messages });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch chat' });
  }
});

export default router;
