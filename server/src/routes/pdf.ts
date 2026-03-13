import { Router, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { authenticate } from '../middleware/auth';
import { upload } from '../config/multer';
import { Pdf } from '../models/Pdf';
import { AuthRequest } from '../types';

const router = Router();

router.use(authenticate);

router.post('/upload', upload.single('pdf'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const title = req.body.title || req.file.originalname.replace('.pdf', '');

    const pdf = await Pdf.create({
      title,
      filename: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      userId: req.user!.id,
    });

    res.status(201).json({ pdf });
  } catch (error) {
    res.status(500).json({ message: 'Upload failed' });
  }
});

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const pdfs = await Pdf.find({ userId: req.user!.id }).sort({ uploadedAt: -1 });
    res.json({ pdfs });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch PDFs' });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const pdf = await Pdf.findOne({ _id: req.params.id, userId: req.user!.id });
    if (!pdf) {
      res.status(404).json({ message: 'PDF not found' });
      return;
    }
    res.json({ pdf });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch PDF' });
  }
});

router.get('/:id/file', async (req: AuthRequest, res: Response) => {
  try {
    const pdf = await Pdf.findOne({ _id: req.params.id, userId: req.user!.id });
    if (!pdf) {
      res.status(404).json({ message: 'PDF not found' });
      return;
    }

    if (!fs.existsSync(pdf.filePath)) {
      res.status(404).json({ message: 'File not found on disk' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${pdf.originalName}"`);
    fs.createReadStream(pdf.filePath).pipe(res);
  } catch (error) {
    res.status(500).json({ message: 'Failed to serve PDF' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const pdf = await Pdf.findOne({ _id: req.params.id, userId: req.user!.id });
    if (!pdf) {
      res.status(404).json({ message: 'PDF not found' });
      return;
    }

    if (fs.existsSync(pdf.filePath)) {
      fs.unlinkSync(pdf.filePath);
    }

    await pdf.deleteOne();
    res.json({ message: 'PDF deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete PDF' });
  }
});

export default router;
