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
    const orders = await ordersService.getMyOrders(req.user!.userId);
    res.json(orders);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getOrdersByStore(req: Request, res: Response) {
  try {
    const orders = await ordersService.getOrdersByStore(
      parseInt(req.params.id),
      req.user!.userId
    );
    res.json(orders);
  } catch (err: any) {
    res.status(403).json({ message: err.message });
  }
}

export async function getAvailableOrders(_req: Request, res: Response) {
  try {
    const orders = await ordersService.getAvailableOrders();
    res.json(orders);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getMyDeliveries(req: Request, res: Response) {
  try {
    const orders = await ordersService.getMyDeliveries(req.user!.userId);
    res.json(orders);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function getOrderById(req: Request, res: Response) {
  try {
    const order = await ordersService.getOrderById(parseInt(req.params.id));
    res.json(order);
  } catch (err: any) {
    res.status(404).json({ message: err.message });
  }
}

export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const order = await ordersService.updateStatus(
      parseInt(req.params.id),
      req.body.status
    );
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function acceptOrder(req: Request, res: Response) {
  try {
    const order = await ordersService.acceptOrder(
      parseInt(req.params.id),
      req.user!.userId
    );
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function declineOrder(req: Request, res: Response) {
  try {
    const order = await ordersService.declineOrder(
      parseInt(req.params.id),
      req.user!.userId
    );
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function markDelivered(req: Request, res: Response) {
  try {
    const order = await ordersService.markDelivered(
      parseInt(req.params.id),
      req.user!.userId
    );
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}