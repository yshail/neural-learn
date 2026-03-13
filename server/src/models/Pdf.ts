import mongoose, { Document, Schema } from 'mongoose';

export interface IPdf extends Document {
  title: string;
  filename: string;
  originalName: string;
  filePath: string;
  fileSize: number;
  userId: mongoose.Types.ObjectId;
  uploadedAt: Date;
}

const pdfSchema = new Schema<IPdf>({
  title: { type: String, required: true, trim: true },
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  filePath: { type: String, required: true },
  fileSize: { type: Number, required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  uploadedAt: { type: Date, default: Date.now },
});

export const Pdf = mongoose.model<IPdf>('Pdf', pdfSchema);
