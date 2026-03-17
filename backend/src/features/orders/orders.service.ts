import * as ordersRepository from './orders.repository';
import * as productsRepository from '../products/products.repository';
import * as storesRepository from '../stores/stores.repository';
import { CreateOrderDTO } from './orders.dto';
import { OrderStatus } from '../../common/types';

export async function createOrder(consumerId: number, data: CreateOrderDTO) {
  // Verificar que la tienda existe y está abierta
  const store = await storesRepository.getStoreById(data.storeId);
  if (!store) throw new Error('Tienda no encontrada');
  if (!store.is_open) throw new Error('La tienda está cerrada');

  // Calcular el total verificando cada producto
  let total = 0;
  const itemsWithPrice: { productId: number; quantity: number; unitPrice: number; subtotal: number }[] = [];

  for (const item of data.items) {
    const product = await productsRepository.getProductById(item.productId);
    if (!product) throw new Error(`Producto ${item.productId} no encontrado`);
    if (!product.is_available) throw new Error(`El producto "${product.name}" no está disponible`);
    if (product.store_id !== data.storeId) throw new Error('El producto no pertenece a esta tienda');

    const subtotal = product.price * item.quantity;
    total += subtotal;

    itemsWithPrice.push({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: product.price,
      subtotal,
    });
  }

  // Crear la orden
  const order = await ordersRepository.createOrder({
    consumerId,
    storeId: data.storeId,
    deliveryAddress: data.deliveryAddress,
    paymentMethod: data.paymentMethod,
    total,
  });

  // Crear los items
  await ordersRepository.createOrderItems(order.id, itemsWithPrice);

  return order;
}

export async function getMyOrders(consumerId: number) {
  return ordersRepository.getOrdersByConsumer(consumerId);
}

export async function getOrdersByStore(storeId: number, userId: number) {
  // Verificar que la tienda pertenece al usuario
  const store = await storesRepository.getStoreByUserId(userId);
  if (!store || store.id !== storeId) {
    throw new Error('No tienes acceso a esta tienda');
  }
  return ordersRepository.getOrdersByStore(storeId);
}

export async function getAvailableOrders() {
  return ordersRepository.getAvailableOrders();
}

export async function getMyDeliveries(deliveryUserId: number) {
  return ordersRepository.getOrdersByDelivery(deliveryUserId);
}

export async function getOrderById(orderId: number) {
  const order = await ordersRepository.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  return order;
}

export async function acceptOrder(orderId: number, deliveryUserId: number) {
  const order = await ordersRepository.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  if (order.status !== 'ready_for_delivery') {
    throw new Error('Esta orden no está disponible para tomar');
  }
  return ordersRepository.assignDelivery(orderId, deliveryUserId);
}

export async function markDelivered(orderId: number, deliveryUserId: number) {
  const order = await ordersRepository.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  if (order.delivery_user_id !== deliveryUserId) {
    throw new Error('No puedes marcar como entregada una orden que no es tuya');
  }
  if (order.status !== 'taken_by_delivery') {
    throw new Error('La orden debe estar en camino para marcarla como entregada');
  }
  return ordersRepository.updateOrderStatus(orderId, 'delivered');
}

export async function updateStatus(orderId: number, status: OrderStatus) {
  const allowed: OrderStatus[] = ['accepted_by_store', 'ready_for_delivery', 'cancelled'];
  if (!allowed.includes(status)) {
    throw new Error(`Estado no permitido: ${status}`);
  }
  const order = await ordersRepository.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  return ordersRepository.updateOrderStatus(orderId, status);
}

export async function declineOrder(orderId: number, deliveryUserId: number) {
  const order = await ordersRepository.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  if (order.delivery_user_id !== deliveryUserId) {
    throw new Error('No puedes rechazar una orden que no es tuya');
  }
  // Volvemos la orden a "ready_for_delivery" para que otro repartidor la tome
  return ordersRepository.updateOrderStatus(orderId, 'ready_for_delivery');
}