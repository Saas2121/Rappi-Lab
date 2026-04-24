import { Request, Response } from 'express';
import * as ordersService from './orders.service';

export async function createOrder(req: Request, res: Response) {
  try {
    const order = await ordersService.createOrder(req.user!.userId, req.body);
    res.status(201).json(order);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function getMyOrders(req: Request, res: Response) {
  try {
    res.json(await ordersService.getMyOrders(req.user!.userId));
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getOrdersByStore(req: Request, res: Response) {
  try {
    res.json(await ordersService.getOrdersByStore(parseInt(req.params.id), req.user!.userId));
  } catch (err: any) {
    res.status(403).json({ message: err.message });
  }
}

export async function getAvailableOrders(_req: Request, res: Response) {
  try {
    res.json(await ordersService.getAvailableOrders());
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getMyDeliveries(req: Request, res: Response) {
  try {
    res.json(await ordersService.getMyDeliveries(req.user!.userId));
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getOrderById(req: Request, res: Response) {
  try {
    res.json(await ordersService.getOrderById(parseInt(req.params.id)));
  } catch (err: any) {
    res.status(404).json({ message: err.message });
  }
}

// Lab 4: acepta la orden → "En entrega"
export async function acceptOrder(req: Request, res: Response) {
  try {
    const order = await ordersService.acceptOrder(parseInt(req.params.id), req.user!.userId);
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

// Lab 4: actualiza posición del repartidor
export async function updatePosition(req: Request, res: Response) {
  try {
    const { lat, lng } = req.body;
    const result = await ordersService.updatePosition(
      parseInt(req.params.id),
      req.user!.userId,
      lng, lat
    );
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function declineOrder(req: Request, res: Response) {
  try {
    res.json(await ordersService.declineOrder(parseInt(req.params.id), req.user!.userId));
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}