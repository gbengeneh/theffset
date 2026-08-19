export type CarImage = {
  id: number;
  image_url: string;
  sort_order: number;
};

export type Car = {
  id: number;
  make: string;
  model: string;
  year: number;
  price: string;
  deposit_amount: string;
  mileage: number | null;
  condition: "new" | "used" | "certified_pre_owned";
  transmission: "automatic" | "manual";
  fuel_type: "petrol" | "diesel" | "hybrid" | "electric";
  color: string | null;
  vin: string | null;
  description: string | null;
  features: string[];
  status: "available" | "reserved" | "sold";
  images: CarImage[];
  created_at: string;
};

export type MarketplaceCategory = {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  listings_count?: number;
  children: MarketplaceCategory[];
};

export type MarketplaceListing = {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  short_description: string | null;
  description: string | null;
  price: string;
  compare_at_price: string | null;
  deposit_amount: string | null;
  condition: "new" | "used" | "refurbished" | "certified_pre_owned";
  status: "active" | "reserved" | "sold" | "out_of_stock";
  stock_quantity: number | null;
  is_featured: boolean;
  attributes: Record<string, string | number | boolean | null>;
  category: MarketplaceCategory;
  images: Array<{ id: number; image_url: string; alt_text: string | null; sort_order: number }>;
  details: null | ({ type: "vehicle"; features: string[] } & Record<string, string | number | null | string[]>);
  fashion_details: null | { brand: string | null; gender: string | null; genders: string[]; material: string | null; sizes: string[]; colors: string[] };
  gadget_details: null | { brand: string | null; model: string | null; storage: string | null; memory: string | null; warranty: string | null; specifications: Record<string, unknown> };
  variants: Array<{ id:number; sku:string|null; options:Record<string,string>; price:string|null; stock_quantity:number; is_active:boolean }>;
};

export function formatNaira(value: string | number): string {
  const amount = typeof value === "string" ? Number(value) : value;
  return `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

export function formatMileage(value: number | null): string {
  if (value === null) return "—";
  return `${value.toLocaleString("en-NG")} km`;
}

export function conditionLabel(condition: Car["condition"]): string {
  return condition.replace(/_/g, " ");
}
