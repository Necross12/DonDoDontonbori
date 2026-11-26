import mongoose, { Schema } from 'mongoose';

export const NOTIFICATION_TYPES = ['new_chapter', 'role_changed', 'account_suspended'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface INotification {
  userId: mongoose.Types.ObjectId;
  type: NotificationType;
  // Datos para armar el mensaje; cuáles vienen depende del tipo
  payload: {
    comicId?: string;
    comicTitle?: string;
    chapterNumber?: number;
    chapterTitle?: string;
    role?: string;
  };
  readAt: Date | null;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: NOTIFICATION_TYPES, required: true },
  payload: {
    comicId: String,
    comicTitle: String,
    chapterNumber: Number,
    chapterTitle: String,
    role: String,
  },
  readAt: { type: Date, default: null },
  createdAt: { type: Date, required: true, default: Date.now },
});

notificationSchema.index({ userId: 1, readAt: 1 }); // contar y marcar las no leídas
notificationSchema.index({ userId: 1, createdAt: -1 }); // listar las más recientes

export default mongoose.model<INotification>('Notification', notificationSchema);
