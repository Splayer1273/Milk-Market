import { Router } from 'express';
import { authController } from './auth.controller.js';
import { validateBody } from '../../shared/middleware/validate.js';
import {
  loginSchema,
  registerSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validator.js';
import { authenticate } from '../../shared/middleware/auth.js';
import { authRateLimiter } from '../../shared/middleware/rateLimiter.js';

const router = Router();

router.post('/register', authRateLimiter, validateBody(registerSchema), authController.register.bind(authController));
router.post('/login', authRateLimiter, validateBody(loginSchema), authController.login.bind(authController));
router.post('/refresh', validateBody(refreshTokenSchema.partial()), authController.refresh.bind(authController));
router.post('/logout', authController.logout.bind(authController));
router.post('/forgot-password', authRateLimiter, validateBody(forgotPasswordSchema), authController.forgotPassword.bind(authController));
router.post('/reset-password', authRateLimiter, validateBody(resetPasswordSchema), authController.resetPassword.bind(authController));
router.get('/profile', authenticate, authController.getProfile.bind(authController));
router.patch('/preferences', authenticate, authController.updatePreferences.bind(authController));

export default router;
