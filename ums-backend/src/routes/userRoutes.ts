import express from 'express';
import {
  deleteProfile,
  getSession,
  getUser,
  getUsers,
  login,
  logout,
  register,
  updateProfile,
} from '../controllers/userController';
import { requireAuth, requireSelfOrAdmin } from '../middleware/auth';
import { loginLimiter, registerLimiter } from '../middleware/rateLimit';

const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/logout', logout);

router.use(requireAuth);
router.get('/me', getSession);
router.get('/', getUsers);
router.get('/:id', getUser);
router.put('/:id', requireSelfOrAdmin, updateProfile);
router.delete('/:id', requireSelfOrAdmin, deleteProfile);

export default router;
