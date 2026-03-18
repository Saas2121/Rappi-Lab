import { Request, Response } from 'express';
import * as authService from './auth.service';

// El controller maneja request/response
// Llama al service y devuelve la respuesta HTTP adecuada

export async function register(req: Request, res: Response) {
  try {
    const user = await authService.register(req.body);
    res.status(201).json({ message: 'Usuario registrado', user });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(401).json({ message: err.message });
  }
}