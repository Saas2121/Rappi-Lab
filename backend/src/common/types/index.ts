export type UserRole    = 'consumer' | 'store' | 'delivery';
export type OrderStatus =
  | 'created'
  | 'accepted_by_store'
  | 'ready_for_delivery'
  | 'taken_by_delivery'
  | 'delivered'
  | 'cancelled';

export interface TokenPayload {
  userId: number;
  email:  string;
  role:   UserRole;
}