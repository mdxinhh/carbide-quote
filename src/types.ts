export type Currency = 'USD' | 'RMB' | 'RUB' | 'EUR' | 'KZT';
export type Language = 'ZH' | 'RU' | 'EN' | 'ZH_RU' | 'ZH_EN' | 'RU_EN';

export interface DiscountTier {
  minQty: number;
  factor: number;
  levelZH: string;
  levelRU: string;
  levelEN: string;
}

export interface SinglePieceItem {
  id: string;
  size: string; // e.g., '3mm'
  packaging: 'Bag' | 'Plastic Box';
  moq100PriceUSD: number;
  moq1000PriceUSD: number;
  moq5000PriceUSD: number;
}

export interface DrillBitSetItem {
  id: string;
  spec: string; // e.g. "3, 4, 5, 6 mm (4 pcs)"
  pcsCount: number;
  packaging: 'Bag' | 'Plastic Box';
  moq100PriceUSD: number;
  moq1000PriceUSD: number;
  moq5000PriceUSD: number;
}

export interface CartItem {
  type: 'single' | 'set';
  itemId: string;
  title: string;
  packaging: 'Bag' | 'Plastic Box';
  qty: number;
  customPriceUSD?: number;
}

export interface SupplierInfo {
  companyName: string;
  companyNameRU: string;
  salesperson: string;
  contactPhone: string;
  wechatId: string;
  whatsapp: string;
  email: string;
  validityDays: number;
  tradeTerms: 'EXW' | 'FOB' | 'CIF' | 'DDP';
  note: string;
}

export type PosterTheme = 'dark-gold' | 'clean-blue' | 'emerald-factory' | 'classic-paper';
export type PosterTemplateType = 'full-catalog' | 'best-sellers' | 'custom-quote' | 'tiered-pricing';
