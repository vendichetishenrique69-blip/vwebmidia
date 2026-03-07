import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const ADMINS_FILE = path.join(__dirname, '../database/admins.json');
let adminsCache: Admin[] | null = null;

interface Admin {
  id: string;
  username: string;
  password: string; // bcrypted
  email: string;
  twoFactorSecret?: string;
  twoFactorEnabled: boolean;
  createdAt: string;
  lastLogin?: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  requiresOTP?: boolean;
  tempToken?: string;
}

function createDefaultAdmin(): Admin {
  return {
    id: 'admin-1',
    username: process.env.ADMIN_USERNAME || 'admin',
    password: bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10),
    email: process.env.ADMIN_EMAIL || 'admin@hananori.com',
    twoFactorSecret: undefined,
    twoFactorEnabled: false,
    createdAt: new Date().toISOString(),
  };
}

function readAdminsFromFile(): Admin[] | null {
  try {
    if (!fs.existsSync(ADMINS_FILE)) {
      return null;
    }

    return JSON.parse(fs.readFileSync(ADMINS_FILE, 'utf-8')) as Admin[];
  } catch {
    return null;
  }
}

function writeAdminsToFile(admins: Admin[]): boolean {
  try {
    const adminsDir = path.dirname(ADMINS_FILE);
    if (!fs.existsSync(adminsDir)) {
      fs.mkdirSync(adminsDir, { recursive: true });
    }

    fs.writeFileSync(ADMINS_FILE, JSON.stringify(admins, null, 2));
    return true;
  } catch {
    return false;
  }
}

function getAdmins(): Admin[] {
  const fileAdmins = readAdminsFromFile();
  if (fileAdmins && fileAdmins.length > 0) {
    adminsCache = fileAdmins;
    return fileAdmins;
  }

  if (!adminsCache || adminsCache.length === 0) {
    adminsCache = [createDefaultAdmin()];
    writeAdminsToFile(adminsCache);
  }

  return adminsCache;
}

function saveAdmins(admins: Admin[]) {
  adminsCache = admins;
  writeAdminsToFile(admins);
}

// LOGIN: Verifica credenciais
export async function login(username: string, password: string) {
  const admins = getAdmins();
  const admin = admins.find(a => a.username === username);

  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return { success: false, message: 'Credenciais inválidas' };
  }

  // Se 2FA está ativado, retorna tempToken para verificar OTP
  if (admin.twoFactorEnabled) {
    const tempToken = jwt.sign(
      { id: admin.id, username: admin.username, temp: true },
      JWT_SECRET,
      { expiresIn: '5m' }
    );
    return {
      success: true,
      message: 'Código 2FA necessário',
      requiresOTP: true,
      tempToken,
    };
  }

  // Caso contrário, faz login direto
  const token = jwt.sign(
    { id: admin.id, username: admin.username },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  // Update last login
  admin.lastLogin = new Date().toISOString();
  saveAdmins(admins);

  return {
    success: true,
    message: 'Login bem-sucedido',
    token,
  };
}

// VERIFY OTP: Verifica código 2FA
export async function verifyOTP(tempToken: string, code: string) {
  try {
    const decoded = jwt.verify(tempToken, JWT_SECRET) as any;
    if (!decoded.temp) {
      return { success: false, message: 'Token inválido' };
    }

    const admins = getAdmins();
    const admin = admins.find(a => a.id === decoded.id);

    if (!admin || !admin.twoFactorSecret) {
      return { success: false, message: 'Admin não encontrado' };
    }

    const isValid = speakeasy.totp.verify({
      secret: admin.twoFactorSecret,
      encoding: 'base32',
      token: code,
      window: 2, // Aceita código até 2 janelas atrás/frente
    });

    if (!isValid) {
      return { success: false, message: 'Código 2FA inválido' };
    }

    // Gera token permanente
    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    admin.lastLogin = new Date().toISOString();
    saveAdmins(admins);

    return {
      success: true,
      message: '2FA verificado com sucesso',
      token,
    };
  } catch (error) {
    return { success: false, message: 'Token expirado' };
  }
}

// SETUP 2FA: Gera secret e QR code
export async function setupTwoFactor(adminId: string) {
  const admins = getAdmins();
  const admin = admins.find(a => a.id === adminId);

  if (!admin) {
    return { success: false, message: 'Admin não encontrado' };
  }

  const secret = speakeasy.generateSecret({
    name: `Hana Nori (${admin.username})`,
    issuer: 'Hana Nori Delivery',
  });

  // Gera QR code
  const qrCode = await QRCode.toDataURL(secret.otpauth_url!);

  return {
    success: true,
    secret: secret.base32,
    qrCode,
    message: 'Configure seu app autenticador',
  };
}

// ENABLE 2FA: Ativa 2FA após verificar primeiro código
export async function enableTwoFactor(adminId: string, secret: string, code: string) {
  const isValid = speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token: code,
    window: 2,
  });

  if (!isValid) {
    return { success: false, message: 'Código inválido' };
  }

  const admins = getAdmins();
  const admin = admins.find(a => a.id === adminId);

  if (!admin) {
    return { success: false, message: 'Admin não encontrado' };
  }

  admin.twoFactorSecret = secret;
  admin.twoFactorEnabled = true;
  saveAdmins(admins);

  return {
    success: true,
    message: '2FA ativado com sucesso',
  };
}

// DISABLE 2FA: Desativa 2FA
export async function disableTwoFactor(adminId: string, password: string) {
  const admins = getAdmins();
  const admin = admins.find(a => a.id === adminId);

  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return { success: false, message: 'Senha inválida' };
  }

  admin.twoFactorSecret = undefined;
  admin.twoFactorEnabled = false;
  saveAdmins(admins);

  return {
    success: true,
    message: '2FA desativado',
  };
}

// CHANGE PASSWORD: Muda senha
export async function changePassword(adminId: string, currentPassword: string, newPassword: string) {
  const admins = getAdmins();
  const admin = admins.find(a => a.id === adminId);

  if (!admin || !bcrypt.compareSync(currentPassword, admin.password)) {
    return { success: false, message: 'Senha atual incorreta' };
  }

  if (newPassword.length < 6) {
    return { success: false, message: 'Senha deve ter no mínimo 6 caracteres' };
  }

  admin.password = bcrypt.hashSync(newPassword, 10);
  saveAdmins(admins);

  return {
    success: true,
    message: 'Senha alterada com sucesso',
  };
}

// VERIFY TOKEN: Verifica se token é válido
export async function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded.temp) {
      return { valid: false, message: 'Token temporário' };
    }
    return { valid: true, admin: decoded };
  } catch (error) {
    return { valid: false, message: 'Token inválido ou expirado' };
  }
}

// GET ADMIN INFO: Retorna info do admin
export async function getAdminInfo(adminId: string) {
  const admins = getAdmins();
  const admin = admins.find(a => a.id === adminId);

  if (!admin) {
    return { success: false, message: 'Admin não encontrado' };
  }

  return {
    success: true,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      twoFactorEnabled: admin.twoFactorEnabled,
      createdAt: admin.createdAt,
      lastLogin: admin.lastLogin,
    },
  };
}
