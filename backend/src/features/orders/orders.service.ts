import * as ordersRepo   from './orders.repository';
import * as productsRepo from '../products/products.repository';
import * as storesRepo   from '../stores/stores.repository';
import { OrderStatus }   from '../../common/types';

export async function createOrder(consumerId: number, body: any) {
  const store = await storesRepo.getStoreById(body.storeId);
  if (!store)         throw new Error('Tienda no encontrada');
  if (!store.is_open) throw new Error('La tienda está cerrada');

  // Lab 4: validar que vengan coordenadas de destino
  if (body.destLat === undefined || body.destLng === undefined) {
    throw new Error('Debes seleccionar un punto de entrega en el mapa');
  }

  let total = 0;
  const itemsWithPrice: any[] = [];

  for (const item of body.items) {
    const product = await productsRepo.getProductById(item.productId);
    if (!product)                              throw new Error(`Producto ${item.productId} no encontrado`);
    if (!product.is_available)                 throw new Error(`"${product.name}" no está disponible`);
    if (product.store_id !== body.storeId)     throw new Error('Producto no pertenece a esta tienda');

    const subtotal = product.price * item.quantity;
    total += subtotal;
    itemsWithPrice.push({
      productId: item.productId, quantity: item.quantity,
      unitPrice: product.price, subtotal,
    });
  }

  const order = await ordersRepo.createOrder({
    consumerId,
    storeId:         body.storeId,
    deliveryAddress: body.deliveryAddress,
    paymentMethod:   body.paymentMethod,
    total,
    destLng:         body.destLng,
    destLat:         body.destLat,
  });
  await ordersRepo.createOrderItems(order.id, itemsWithPrice);
  return order;
}

export async function getMyOrders(consumerId: number) {
  return ordersRepo.getOrdersByConsumer(consumerId);
}

export async function getOrdersByStore(storeId: number, userId: number) {
  const store = await storesRepo.getStoreByUserId(userId);
  if (!store || store.id !== storeId) throw new Error('No tienes acceso a esta tienda');
  return ordersRepo.getOrdersByStore(storeId);
}

export async function getAvailableOrders() {
  return ordersRepo.getAvailableOrders();
}

export async function getMyDeliveries(deliveryUserId: number) {
  return ordersRepo.getOrdersByDelivery(deliveryUserId);
}

export async function getOrderById(orderId: number) {
  const order = await ordersRepo.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  return order;
}

// Lab 4: acepta la orden → estado "En entrega"
export async function acceptOrder(orderId: number, deliveryUserId: number) {
  const order = await ordersRepo.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  if (order.status !== OrderStatus.CREATED) {
    throw new Error('Esta orden no está disponible');
  }
  return ordersRepo.assignDelivery(orderId, deliveryUserId);
}

// Lab 4: actualiza posición del repartidor y detecta llegada
export async function updatePosition(
  orderId: number,
  deliveryUserId: number,
  lng: number,
  lat: number
) {
  const order = await ordersRepo.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  if (order.delivery_user_id !== deliveryUserId) {
    throw new Error('No puedes actualizar una orden que no es tuya');
  }
  return ordersRepo.updateDeliveryPosition(orderId, lng, lat);
}

export async function declineOrder(orderId: number, deliveryUserId: number) {
  const order = await ordersRepo.getOrderById(orderId);
  if (!order) throw new Error('Orden no encontrada');
  if (order.delivery_user_id !== deliveryUserId) throw new Error('No puedes rechazar una orden que no es tuya');
  return ordersRepo.updateOrderStatus(orderId, OrderStatus.CREATED);
}