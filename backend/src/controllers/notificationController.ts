import type { Request, Response } from 'express';
import { toPublicNotification } from '../core/notifications';
import Notification from '../models/notification';

// Cuántas notificaciones, de la más reciente hacia atrás, se entregan como máximo
const LIST_LIMIT = 100;

// Las rutas pasan por checkToken, así que req.Usuario siempre existe aquí
const userId = (req: Request): string => String(req.Usuario?.id);

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  const notifications = await Notification.find({ userId: userId(req) })
    .sort({ createdAt: -1 })
    .limit(LIST_LIMIT);
  res.status(200).json(notifications.map(toPublicNotification));
};

export const markAsRead = async (req: Request, res: Response): Promise<void> => {
  // Filtrar también por usuario: la de otra persona se responde igual que una inexistente
  const notification = await Notification.findOne({ _id: req.params.id, userId: userId(req) });
  if (!notification) {
    res.status(404).json({ success: false, message: 'Notificación no encontrada.' });
    return;
  }

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
  }
  res.status(200).json(toPublicNotification(notification));
};

export const markAllAsRead = async (req: Request, res: Response): Promise<void> => {
  await Notification.updateMany({ userId: userId(req), readAt: null }, { readAt: new Date() });
  res.status(200).json({});
};
