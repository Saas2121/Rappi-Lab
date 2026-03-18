import { Router } from 'express';
import * as authController from './auth.controller';

const router = Router();

// POST /auth/register
router.post('/register', authController.register);

// POST /auth/login
router.post('/login', authController.login);

export default router;