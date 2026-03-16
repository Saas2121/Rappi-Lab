import { Request, ResponseToolkit } from '@hapi/hapi';
import jwt from 'jsonwebtoken';
import { TokenPayload, UserRole } from '../types';

export function authenticate(req: Request, h: ResponseToolkit) {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return h.response({ message: 'Token requerido' }).code(401).takeover();
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;
    req.auth.credentials = { user: payload };
    return h.continue;
  } catch {
    return h.response({ message: 'Token inválido o expirado' }).code(401).takeover();
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, h: ResponseToolkit) => {
    const credentials = req.auth.credentials as any;
    const user = credentials?.user as TokenPayload | undefined;

    if (!user) {
      return h.response({ message: 'No autenticado' }).code(401).takeover();
    }

    if (!roles.includes(user.role)) {
      return h
        .response({ message: `Acceso denegado. Se requiere rol: ${roles.join(' o ')}` })
        .code(403)
        .takeover();
    }

    return h.continue;
  };
}