import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { RegisterDTO, LoginDTO } from './auth.dto';
import * as authRepository from './auth.repository';

export async function register(data: RegisterDTO) {
  const existing = await authRepository.findUserByEmail(data.email);
  if (existing) {
    throw new Error('El email ya está registrado');
  }
  if (data.role === 'store' && !data.storeName) {
    throw new Error('Se requiere el nombre de la tienda');
  }
  const hashedPassword = await bcrypt.hash(data.password, 10);
  const user = await authRepository.createUser({ ...data, hashedPassword });
  if (data.role === 'store' && data.storeName) {
    await authRepository.createStore(user.id, data.storeName);
  }

  return user;
}

export async function login(data: LoginDTO) {
  const user = await authRepository.findUserByEmail(data.email);
  if (!user) {
    throw new Error('Credenciales inválidas');
  }
  const passwordMatch = await bcrypt.compare(data.password, user.password);
  if (!passwordMatch) {
    throw new Error('Credenciales inválidas');
  }
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' } as jwt.SignOptions
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}