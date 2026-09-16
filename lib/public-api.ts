import type { Car, MarketplaceCategory, MarketplaceListing } from "@/lib/admin-types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

async function publicFetch<T>(path: string, fallback: T, revalidate = 60): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!response.ok) return fallback;
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export async function createMarketplaceOrder(payload: unknown, token?: string | null): Promise<{id:number;reference_code:string;total:string}> {
  const response=await fetch(`${API_URL}/marketplace/orders`,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify(payload)});
  const data=await response.json();
  if(!response.ok)throw new Error(data?.message??"Could not create your order.");
  return data;
}

export async function initializeMarketplacePayment(orderReference:string):Promise<{authorization_url:string}> {
  const response=await fetch(`${API_URL}/payments/marketplace-orders/${encodeURIComponent(orderReference)}/initialize`,{method:"POST",headers:{Accept:"application/json"}});
  const data=await response.json();
  if(!response.ok)throw new Error(data?.message??"Could not start payment.");
  return data;
}

export async function verifyMarketplacePayment(reference:string):Promise<{reference_code:string;total:string;payment_status:string;status:string}> {
  const response=await fetch(`${API_URL}/payments/marketplace/verify/${encodeURIComponent(reference)}`,{headers:{Accept:"application/json"}});
  const data=await response.json();
  if(!response.ok)throw new Error(data?.message??"Could not verify payment.");
  return data;
}

export type DeliveryZone={id:number;name:string;state:string|null;fee:string;estimated_delivery:string|null};
export async function getDeliveryZones():Promise<DeliveryZone[]>{return publicFetch<DeliveryZone[]>("/marketplace/delivery-zones",[],300)}

export type CarFilters = {
  make?: string;
  condition?: string;
  year?: string;
  min_price?: string;
  max_price?: string;
};

export function getCars(filters: CarFilters = {}): Promise<Car[]> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return publicFetch<Car[]>(query ? `/cars?${query}` : "/cars", []);
}

export function getCar(id: string | number): Promise<Car | null> {
  return publicFetch<Car | null>(`/cars/${id}`, null, 30);
}

export function getMarketplaceCategories(): Promise<MarketplaceCategory[]> {
  return publicFetch<MarketplaceCategory[]>("/marketplace/categories", []);
}

export async function getMarketplaceListings(filters: { category?: string; featured?: boolean; q?: string; condition?: string; min_price?: string; max_price?: string } = {}): Promise<MarketplaceListing[]> {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.featured) params.set("featured", "1");
  if (filters.q) params.set("q", filters.q);
  if (filters.condition) params.set("condition", filters.condition);
  if (filters.min_price) params.set("min_price", filters.min_price);
  if (filters.max_price) params.set("max_price", filters.max_price);
  const response = await publicFetch<{ data: MarketplaceListing[] } | MarketplaceListing[]>(
    `/marketplace/listings${params.size ? `?${params}` : ""}`,
    { data: [] },
  );
  return Array.isArray(response) ? response : response.data;
}

export type ShopFiltersInput = Partial<Record<"category"|"q"|"condition"|"min_price"|"max_price"|"sort"|"page"|"make"|"model"|"year"|"transmission"|"fuel_type"|"max_mileage"|"brand"|"gender"|"size"|"color"|"material"|"storage"|"memory", string>>;
export async function getMarketplacePage(filters: ShopFiltersInput={}):Promise<{data:MarketplaceListing[];meta:{current_page:number;last_page:number;total:number}}>{
 const params=new URLSearchParams();Object.entries(filters).forEach(([key,value])=>{if(value)params.set(key,value)});params.set("per_page","12");
 return publicFetch(`/marketplace/listings?${params}`,{data:[],meta:{current_page:1,last_page:1,total:0}});
}

export function getMarketplaceListing(slug: string): Promise<MarketplaceListing | null> {
  return publicFetch<MarketplaceListing | null>(`/marketplace/listings/${encodeURIComponent(slug)}`, null, 30);
}
