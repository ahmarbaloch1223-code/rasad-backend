export interface CreateCategoryInput {
  name: string;
  slug: string;
  parentId?: string;
  sortOrder?: number;
  tone?: string;
}
export interface CreateBrandInput {
  name: string;
  slug: string;
}
export interface CreateProductInput {
  name: string;
  slug: string;
  sku: string;
  barcode?: string;
  brandId: string;
  categoryId: string;
  unit?: string;
  pricePaisa: number;
  mrpPaisa: number;
  costPricePaisa: number;
  taxPercent?: number;
  images?: string[];
  variants?: Array<{
    id: string;
    label: string;
    multiplier: number;
    pricePaisa: number;
  }>;
  bulkTiers?: Array<{ minimum: number; pricePerUnitPaisa: number }>;
}
export interface CreateWarehouseInput {
  name: string;
  city: string;
  address?: string;
}
