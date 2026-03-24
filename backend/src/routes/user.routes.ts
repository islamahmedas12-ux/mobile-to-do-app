import { Router } from 'express';
import { authenticate, requireEmailVerification } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *       401:
 *         description: Authentication required
 */
router.get('/me', authenticate, (req, res) => {
  res.json({
    status: 'success',
    data: {
      user: req.user
    }
  });
});

/**
 * @swagger
 * /users/me:
 *   patch:
 *     summary: Update current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               timezone:
 *                 type: string
 *               locale:
 *                 type: string
 *               theme:
 *                 type: string
 *                 enum: [LIGHT, DARK, AUTO]
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Authentication required
 */
router.patch('/me', authenticate, requireEmailVerification, async (req, res, next) => {
  try {
    // This is a placeholder for user update functionality
    // You would implement the actual update logic here
    res.json({
      status: 'success',
      message: 'Profile update endpoint ready for implementation'
    });
  } catch (error) {
    next(error);
  }
});

export { router as userRoutes };