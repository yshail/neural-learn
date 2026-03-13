import mongoose, { Document, Schema } from 'mongoose';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface IChat extends Document {
  pdfId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const chatMessageSchema = new Schema<ChatMessage>({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const chatSchema = new Schema<IChat>({
  pdfId: { type: Schema.Types.ObjectId, ref: 'Pdf', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [chatMessageSchema],
}, { timestamps: true });

chatSchema.index({ pdfId: 1, userId: 1 }, { unique: true });

export const Chat = mongoose.model<IChat>('Chat', chatSchema);
