import { PIZZAS } from "../data/menu";
import { supabase } from "./supabase";

// ---------------------------------------------------------------------------
// Menu: lives in the code (src/data/menu.js) so photos and translations
// stay together. Kept async so it could move to a table later.
// ---------------------------------------------------------------------------
export async function getMenu() {
  return PIZZAS;
}

// ---------------------------------------------------------------------------
// Orders: Supabase table "orders" when configured, otherwise localStorage.
// The app always works with camelCase objects; the mappers translate.
// ---------------------------------------------------------------------------
const LOCAL_KEY = "ss-orders";

const FIELDS = {
  id: "id",
  createdAt: "created_at",
  customer: "customer",
  address: "address",
  position: "position",
  approximateLocation: "approximate_location",
  cart: "cart",
  subtotal: "subtotal",
  deliveryFee: "delivery_fee",
  discount: "discount",
  promoCode: "promo_code",
  priority: "priority",
  priorityPrice: "priority_price",
  tip: "tip",
  total: "total",
  payment: "payment",
  status: "status",
  route: "route",
  routeDistance: "route_distance",
  routeDuration: "route_duration",
  driver: "driver",
  estimatedDelivery: "estimated_delivery",
  boxNote: "box_note",
  rating: "rating",
  review: "review",
};

function toRow(obj) {
  const row = {};
  for (const [k, v] of Object.entries(obj)) if (k in FIELDS) row[FIELDS[k]] = v;
  return row;
}

function fromRow(row) {
  const obj = {};
  for (const [k, col] of Object.entries(FIELDS)) if (col in row) obj[k] = row[col];
  return obj;
}

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY)) ?? {};
  } catch {
    return {};
  }
}

function writeLocal(orders) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(orders));
}

const ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function generateId() {
  let id = "SS";
  for (let i = 0; i < 6; i++)
    id += ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)];
  return id;
}

export async function createOrder(newOrder) {
  const order = {
    ...newOrder,
    id: generateId(),
    createdAt: newOrder.createdAt ?? new Date().toISOString(),
    status: "received",
  };

  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .insert(toRow(order))
      .select()
      .single();
    if (error) {
      console.error(error);
      throw new Error("create-failed");
    }
    return fromRow(data);
  }

  const orders = readLocal();
  orders[order.id] = order;
  writeLocal(orders);
  return order;
}

export async function getOrder(id) {
  const cleanId = String(id).trim().toUpperCase().replace(/^#/, "");

  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", cleanId)
      .maybeSingle();
    if (error) console.error(error);
    if (error || !data) throw new Error(`not-found:${cleanId}`);
    return fromRow(data);
  }

  const order = readLocal()[cleanId];
  if (!order) throw new Error(`not-found:${cleanId}`);
  return order;
}

export async function getOrders(ids) {
  if (!ids.length) return [];

  if (supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .in("id", ids)
      .order("created_at", { ascending: false });
    if (error) throw new Error("load-failed");
    return data.map(fromRow);
  }

  const orders = readLocal();
  return ids
    .map((id) => orders[id])
    .filter(Boolean)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateOrder(id, patch) {
  if (supabase) {
    const { error } = await supabase
      .from("orders")
      .update(toRow(patch))
      .eq("id", id);
    if (error) {
      console.error(error);
      throw new Error("update-failed");
    }
    return;
  }

  const orders = readLocal();
  if (!orders[id]) throw new Error("update-failed");
  orders[id] = { ...orders[id], ...patch };
  writeLocal(orders);
}
