export type OrderStatus = "NEW" | "CONTACTED" | "CONFIRMED" | "DELIVERED" | "CANCELLED";

export type OrderItem = {
  id?: number;
  order_id?: number;
  bike_id: number | null;
  bike_name: string;
  price: number;
  qty: number;
};

export type Order = {
  id: number;
  order_no: string;
  user_id: string | null;
  customer_name: string;
  phone: string;
  address: string;
  city: string;
  note: string | null;
  total: number;
  status: OrderStatus;
  created_at?: string;
  order_items?: OrderItem[];
};

export const ORDER_STATUSES: OrderStatus[] = ["NEW", "CONTACTED", "CONFIRMED", "DELIVERED", "CANCELLED"];
