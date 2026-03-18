export type UserRole    = 'consumer' | 'store' | 'delivery';
export type OrderStatus =
  | 'created'
  | 'accepted_by_store'
  | 'ready_for_delivery'
  | 'taken_by_delivery'
  | 'delivered'
  | 'cancelled';

export interface User {
  id:    number;
  name:  string;
  email: string;
  role:  UserRole;
}

export interface Store {
  id:         number;
  name:       string;
  is_open:    boolean;
  created_at: string;
}

export interface Product {
  id:           number;
  store_id:     number;
  name:         string;
  description:  string | null;
  price:        number;
  is_available: boolean;
}

export interface Order {
  id:               number;
  consumer_id:      number;
  store_id:         number;
  delivery_user_id: number | null;
  status:           OrderStatus;
  delivery_address: string;
  payment_method:   'cash' | 'card';
  total:            number;
  created_at:       string;
  store_name?:      string;
  consumer_name?:   string;
  items?:           OrderItem[];
}

export interface OrderItem {
  id:           number;
  product_id:   number;
  product_name: string;
  quantity:     number;
  unit_price:   number;
  subtotal:     number;
}

export interface CartItem {
  productId: number;
  name:      string;
  price:     number;
  quantity:  number;
}