export type OrderStatus =
  | "placed"
  | "assigned"
  | "picked_up"
  | "delivered"
  | "cancelled"
  | "refused";

export type AssignmentStatus =
  | "offered"
  | "accepted"
  | "declined"
  | "picked_up"
  | "delivered"
  | "expired";

export type TruckType = "pickup" | "flatbed" | "gooseneck" | "dump";

export type DeliveryEventType =
  | "placed"
  | "assigned"
  | "pickup"
  | "delivered"
  | "issue"
  | "cancelled";

export type Store = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  hours_json: Record<string, string> | null;
  active: boolean;
  created_at: string;
};

export type Product = {
  id: string;
  store_id: string;
  name: string;
  brand: string | null;
  size_lbs: number;
  price_cents: number;
  image_url: string | null;
  category: string | null;
  sku: string | null;
  active: boolean;
  created_at: string;
};

export type Customer = {
  id: string;
  user_id: string | null;
  phone: string;
  email: string | null;
  default_address: string | null;
  ranch_name: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  customer_id: string;
  store_id: string;
  status: OrderStatus;
  delivery_address: string;
  delivery_lat: number | null;
  delivery_lng: number | null;
  distance_miles: number | null;
  window_start: string;
  window_end: string;
  weight_lbs: number;
  truck_size: TruckType;
  subtotal_cents: number;
  delivery_fee_cents: number;
  tip_cents: number;
  total_cents: number;
  payment_intent_id: string | null;
  checkout_session_id: string | null;
  special_instructions: string | null;
  has_forklift_on_site: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  qty: number;
  unit_price_cents: number;
  name_snapshot: string;
  size_lbs_snapshot: number;
};

export type Driver = {
  id: string;
  name: string;
  phone: string;
  truck_type: TruckType;
  capacity_lbs: number;
  insurance_expires: string | null;
  active: boolean;
  last_offered_at: string | null;
  created_at: string;
};

export type Assignment = {
  id: string;
  order_id: string;
  driver_id: string;
  offer_token: string;
  status: AssignmentStatus;
  payout_cents: number;
  offered_at: string;
  accepted_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  pod_photo_url: string | null;
};

export type DeliveryEvent = {
  id: string;
  order_id: string;
  event_type: DeliveryEventType;
  photo_url: string | null;
  lat: number | null;
  lng: number | null;
  notes: string | null;
  created_at: string;
};
