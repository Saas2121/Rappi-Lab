import { Request, ResponseToolkit } from '@hapi/hapi';
import * as authService from './auth.service';

export async function register(req: Request, h: ResponseToolkit) {
  try {
    const user = await authService.register(req.payload as any);
    return h.response(user).code(201);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}

export async function login(req: Request, h: ResponseToolkit) {
  try {
    const result = await authService.login(req.payload as any);
    return h.response(result).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(401);
  }
}