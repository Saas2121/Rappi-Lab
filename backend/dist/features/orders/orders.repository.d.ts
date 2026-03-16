import { OrderStatus } from '../../common/types';
export declare function createOrder(data: {
    consumerId: number;
    storeId: number;
    deliveryAddress: string;
    paymentMethod: string;
    total: number;
}): Promise<any>;
export declare function createOrderItems(orderId: number, items: {
    productId: number;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}[]): Promise<void>;
export declare function getOrdersByConsumer(consumerId: number): Promise<any[]>;
export declare function getOrdersByStore(storeId: number): Promise<any[]>;
export declare function getAvailableOrders(): Promise<any[]>;
export declare function getOrdersByDelivery(deliveryUserId: number): Promise<any[]>;
export declare function getOrderById(orderId: number): Promise<any>;
export declare function updateOrderStatus(orderId: number, status: OrderStatus): Promise<any>;
export declare function assignDelivery(orderId: number, deliveryUserId: number): Promise<any>;
