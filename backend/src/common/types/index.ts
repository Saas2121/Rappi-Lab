export type UserRole = 'consumer' | 'store' | 'delivery';
 
// Lab 4: enum de estados del pedido
export enum OrderStatus {
  CREATED     = 'Creado',
  IN_DELIVERY = 'En entrega',
  DELIVERED   = 'Entregado',
}
 
export interface TokenPayload {
  userId: number;
  email:  string;
  role:   UserRole;
}
 