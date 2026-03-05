import { Router, Response } from 'express';
import {
  login,
  verifyOTP,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  changePassword,
  verifyToken,
  getAdminInfo,
} from '../services/auth';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { toast } from 'sonner';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req: AuthRequest, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username e password obrigatórios' });
    }

    const result = await login(username, password);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req: AuthRequest, res: Response) => {
  try {
    const { tempToken, code } = req.body;

    if (!tempToken || !code) {
      return res.status(400).json({ error: 'tempToken e code obrigatórios' });
    }

    const result = await verifyOTP(tempToken, code);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao verificar 2FA' });
  }
});

// POST /api/auth/setup-2fa (Protegido)
router.post('/setup-2fa', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await setupTwoFactor(req.admin!.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao configurar 2FA' });
  }
});

// POST /api/auth/enable-2fa (Protegido)
router.post('/enable-2fa', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { secret, code } = req.body;

    if (!secret || !code) {
      return res.status(400).json({ error: 'secret e code obrigatórios' });
    }

    const result = await enableTwoFactor(req.admin!.id, secret, code);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao ativar 2FA' });
  }
});

// POST /api/auth/disable-2fa (Protegido)
router.post('/disable-2fa', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: 'password obrigatório' });
    }

    const result = await disableTwoFactor(req.admin!.id, password);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao desativar 2FA' });
  }
});

// POST /api/auth/change-password (Protegido)
router.post('/change-password', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'currentPassword e newPassword obrigatórios' });
    }

    const result = await changePassword(req.admin!.id, currentPassword, newPassword);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao alterar senha' });
  }
});

// GET /api/auth/verify (Protegido)
router.get('/verify', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const result = await verifyToken(token || '');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao verificar token' });
  }
});

// GET /api/auth/me (Protegido)
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await getAdminInfo(req.admin!.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao carregar info' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req: AuthRequest, res: Response) => {
  // Logout é feito no frontend (remove token)
  res.json({ success: true, message: 'Desconectado com sucesso' });
});

export default router;
