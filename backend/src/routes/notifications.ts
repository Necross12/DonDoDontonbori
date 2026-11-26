import { Router } from 'express';
import { getNotifications, markAllAsRead, markAsRead } from '../controllers/notificationController';
import { checkToken } from '../middleware/checkToken';

const router = Router();
router.use(checkToken); // cualquier rol con sesión

router.get('/', getNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);

export default router;
