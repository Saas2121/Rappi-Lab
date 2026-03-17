import { Request, ResponseToolkit } from '@hapi/hapi';
import * as ordersService from './orders.service';

export async function createOrderHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const order = await ordersService.createOrder(user.userId, req.payload as any);
    return h.response(order).code(201);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}

export async function getMyOrdersHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const orders = await ordersService.getMyOrders(user.userId);
    return h.response(orders).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(500);
  }
}

export async function getOrdersByStoreHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const storeId = parseInt(req.params.id);
    const orders = await ordersService.getOrdersByStore(storeId, user.userId);
    return h.response(orders).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(403);
  }
}

export async function getAvailableOrdersHandler(req: Request, h: ResponseToolkit) {
  try {
    const orders = await ordersService.getAvailableOrders();
    return h.response(orders).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(500);
  }
}

export async function getMyDeliveriesHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const orders = await ordersService.getMyDeliveries(user.userId);
    return h.response(orders).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(500);
  }
}

export async function getOrderByIdHandler(req: Request, h: ResponseToolkit) {
  try {
    const orderId = parseInt(req.params.id);
    const order = await ordersService.getOrderById(orderId);
    return h.response(order).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(404);
  }
}

export async function acceptOrderHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const orderId = parseInt(req.params.id);
    const order = await ordersService.acceptOrder(orderId, user.userId);
    return h.response(order).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}

// Store actualiza el estado de una orden (accepted_by_store, ready_for_delivery)
export async function updateOrderStatusHandler(req: Request, h: ResponseToolkit) {
  try {
    const orderId = parseInt(req.params.id);
    const { status } = req.payload as { status: string };
    const order = await ordersService.updateStatus(orderId, status as any);
    return h.response(order).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}

export async function markDeliveredHandler(req: Request, h: ResponseToolkit) {
  try {
    const user    = (req.auth.credentials as any).user;
    const orderId = parseInt(req.params.id);
    const order   = await ordersService.markDelivered(orderId, user.userId);
    return h.response(order).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}

export async function declineOrderHandler(req: Request, h: ResponseToolkit) {
  try {
    const user = (req.auth.credentials as any).user;
    const orderId = parseInt(req.params.id);
    const order = await ordersService.declineOrder(orderId, user.userId);
    return h.response(order).code(200);
  } catch (err: any) {
    return h.response({ message: err.message }).code(400);
  }
}