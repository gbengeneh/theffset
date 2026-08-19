const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export type StoreUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  delivery_address: string | null;
  preferred_fulfillment_type: "pickup" | "delivery";
  preferred_delivery_zone_id: number | null;
  whatsapp_opt_in: boolean;
  email_verified: boolean;
};

export type StoreOrder = {
  id: number;
  reference_code: string;
  name: string;
  phone: string;
  email: string;
  fulfillment_type: "pickup" | "delivery";
  delivery_address: string | null;
  subtotal: string;
  delivery_fee: string;
  total: string;
  status: string;
  payment_status: string;
  tracking_reference: string | null;
  cancellation_reason: string | null;
  created_at: string;
  delivery_zone: { id: number; name: string; estimated_delivery: string | null } | null;
  items: Array<{
    id: number;
    listing_name: string;
    listing_sku: string | null;
    quantity: number;
    purchase_type: "full" | "deposit";
    unit_price: string;
    line_total: string;
    selected_options: Record<string, string>;
  }>;
};

function message(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  const value = data as { message?: string; errors?: Record<string, string[]> };
  return value.message ?? Object.values(value.errors ?? {})[0]?.[0] ?? fallback;
}

async function request<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(message(data, "Could not complete this request."));
  return data as T;
}

export function register(payload: { name: string; email: string; phone: string; password: string; password_confirmation: string }) {
  return request<{ token: string; user: StoreUser }>("/auth/register", { method: "POST", body: JSON.stringify(payload) });
}

export function login(payload: { email: string; password: string }) {
  return request<{ token: string; user: StoreUser }>("/auth/login", { method: "POST", body: JSON.stringify(payload) });
}

export function logout(token: string) {
  return request<{ message: string }>("/auth/logout", { method: "POST" }, token);
}

export function getProfile(token: string) {
  return request<StoreUser>("/customer/profile", {}, token);
}

export function updateProfile(token: string, payload: Omit<StoreUser, "id" | "email_verified">) {
  return request<StoreUser>("/customer/profile", { method: "PUT", body: JSON.stringify(payload) }, token);
}

export function getOrders(token: string) {
  return request<{ data: StoreOrder[] }>("/customer/orders", {}, token);
}

export function getOrder(token: string, id: string) {
  return request<StoreOrder>(`/customer/orders/${encodeURIComponent(id)}`, {}, token);
}
