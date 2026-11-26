import { Router } from 'express';
import { addFavorite, getFavorites, removeFavorite } from '../controllers/favoriteController';
import { checkToken } from '../middleware/checkToken';

const router = Router();
router.use(checkToken); // cualquier rol con sesión

router.get('/', getFavorites);
router.post('/:comicId', addFavorite);
router.delete('/:comicId', removeFavorite);

export default router;
