import { DiscountTier, SinglePieceItem, DrillBitSetItem, SupplierInfo } from '../types';

export const DEFAULT_EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  RMB: 7.20,
  RUB: 90.0,
  EUR: 0.92,
  KZT: 480.0,
};

export const DISCOUNT_TIERS: DiscountTier[] = [
  { minQty: 100, factor: 2.49, levelZH: 'Стандартный опт (基础批发)', levelRU: 'Стандартный опт', levelEN: 'Standard Wholesale' },
  { minQty: 300, factor: 2.45, levelZH: 'Tier 1 Discount (一级折扣)', levelRU: 'Скидка 1 уровня', levelEN: 'Tier 1 Discount' },
  { minQty: 500, factor: 2.40, levelZH: 'Tier 2 Discount (二级折扣)', levelRU: 'Скидка 2 уровня', levelEN: 'Tier 2 Discount' },
  { minQty: 1000, factor: 2.30, levelZH: 'Medium Wholesale (中等批价)', levelRU: 'Средний опт', levelEN: 'Medium Wholesale' },
  { minQty: 3000, factor: 2.20, levelZH: 'Tier 3 Discount (三级折扣)', levelRU: 'Скидка 3 уровня', levelEN: 'Tier 3 Discount' },
  { minQty: 5000, factor: 2.10, levelZH: 'Large Wholesale (大宗大批)', levelRU: 'Крупный опт', levelEN: 'Large Wholesale' },
];

export const SINGLE_PIECES_DATA: SinglePieceItem[] = [
  { id: 'single-3mm', size: '3mm', packaging: 'Bag', moq100PriceUSD: 0.42, moq1000PriceUSD: 0.38, moq5000PriceUSD: 0.35 },
  { id: 'single-4mm', size: '4mm', packaging: 'Bag', moq100PriceUSD: 0.42, moq1000PriceUSD: 0.38, moq5000PriceUSD: 0.35 },
  { id: 'single-5mm', size: '5mm', packaging: 'Bag', moq100PriceUSD: 0.62, moq1000PriceUSD: 0.58, moq5000PriceUSD: 0.53 },
  { id: 'single-6mm', size: '6mm', packaging: 'Bag', moq100PriceUSD: 0.62, moq1000PriceUSD: 0.58, moq5000PriceUSD: 0.53 },
  { id: 'single-8mm', size: '8mm', packaging: 'Bag', moq100PriceUSD: 0.83, moq1000PriceUSD: 0.77, moq5000PriceUSD: 0.70 },
  { id: 'single-10mm', size: '10mm', packaging: 'Bag', moq100PriceUSD: 1.04, moq1000PriceUSD: 0.96, moq5000PriceUSD: 0.88 },
  { id: 'single-12mm', size: '12mm', packaging: 'Bag', moq100PriceUSD: 1.25, moq1000PriceUSD: 1.15, moq5000PriceUSD: 1.05 },
];

export const DRILL_BIT_SETS_DATA: DrillBitSetItem[] = [
  { id: 'set-1', spec: '3, 4, 5, 6 mm (4 pcs)', pcsCount: 4, packaging: 'Bag', moq100PriceUSD: 2.04, moq1000PriceUSD: 1.89, moq5000PriceUSD: 1.72 },
  { id: 'set-2', spec: '6, 8, 10 mm (3 pcs)', pcsCount: 3, packaging: 'Bag', moq100PriceUSD: 2.49, moq1000PriceUSD: 2.30, moq5000PriceUSD: 2.10 },
  { id: 'set-3', spec: '6, 6, 8, 8 mm (4 pcs)', pcsCount: 4, packaging: 'Bag', moq100PriceUSD: 2.91, moq1000PriceUSD: 2.68, moq5000PriceUSD: 2.45 },
  { id: 'set-4', spec: '8, 10, 12 mm (3 pcs)', pcsCount: 3, packaging: 'Bag', moq100PriceUSD: 3.11, moq1000PriceUSD: 2.88, moq5000PriceUSD: 2.63 },
  { id: 'set-5', spec: '6, 8, 10, 12 mm (4 pcs)', pcsCount: 4, packaging: 'Bag', moq100PriceUSD: 3.74, moq1000PriceUSD: 3.45, moq5000PriceUSD: 3.15 },
  { id: 'set-6', spec: '4, 5, 6, 8, 10 mm (5 pcs)', pcsCount: 5, packaging: 'Bag', moq100PriceUSD: 3.51, moq1000PriceUSD: 3.24, moq5000PriceUSD: 2.96 },
  { id: 'set-7', spec: '4, 5, 6, 8, 10 mm (5 pcs)', pcsCount: 5, packaging: 'Plastic Box', moq100PriceUSD: 3.79, moq1000PriceUSD: 3.50, moq5000PriceUSD: 3.20 },
  { id: 'set-8', spec: '5, 6, 8, 10, 12 mm (5 pcs)', pcsCount: 5, packaging: 'Bag', moq100PriceUSD: 4.36, moq1000PriceUSD: 4.03, moq5000PriceUSD: 3.68 },
  { id: 'set-9', spec: '5, 6, 8, 10, 12 mm (5 pcs)', pcsCount: 5, packaging: 'Plastic Box', moq100PriceUSD: 4.64, moq1000PriceUSD: 4.28, moq5000PriceUSD: 3.91 },
  { id: 'set-10', spec: '6, 6, 8, 10, 12 mm (5 pcs)', pcsCount: 5, packaging: 'Bag', moq100PriceUSD: 4.36, moq1000PriceUSD: 4.03, moq5000PriceUSD: 3.68 },
  { id: 'set-11', spec: '6, 6, 8, 10, 12 mm (5 pcs)', pcsCount: 5, packaging: 'Plastic Box', moq100PriceUSD: 4.64, moq1000PriceUSD: 4.28, moq5000PriceUSD: 3.91 },
  { id: 'set-12', spec: '3, 4, 5, 6, 8, 10, 12 mm (7 pcs)', pcsCount: 7, packaging: 'Bag', moq100PriceUSD: 5.19, moq1000PriceUSD: 4.79, moq5000PriceUSD: 4.38 },
  { id: 'set-13', spec: '3, 4, 5, 6, 8, 10, 12 mm (7 pcs)', pcsCount: 7, packaging: 'Plastic Box', moq100PriceUSD: 5.50, moq1000PriceUSD: 5.08, moq5000PriceUSD: 4.64 },
  { id: 'set-14', spec: '3, 4, 5, 6, 6, 8, 10, 12 mm (8 pcs)', pcsCount: 8, packaging: 'Plastic Box', moq100PriceUSD: 6.05, moq1000PriceUSD: 5.59, moq5000PriceUSD: 5.10 },
  { id: 'set-15', spec: '4, 4, 5, 5, 6, 6, 6, 8, 10, 12 mm (10 pcs)', pcsCount: 10, packaging: 'Plastic Box', moq100PriceUSD: 7.02, moq1000PriceUSD: 6.48, moq5000PriceUSD: 5.92 },
  { id: 'set-16', spec: '6x3, 8x3, 10x2, 12x2 mm (10 pcs)', pcsCount: 10, packaging: 'Bag', moq100PriceUSD: 8.92, moq1000PriceUSD: 8.24, moq5000PriceUSD: 7.53 },
  { id: 'set-17', spec: '3x2, 4x2, 5x2, 6x2, 8x2, 10, 12 mm (12 pcs)', pcsCount: 12, packaging: 'Bag', moq100PriceUSD: 8.02, moq1000PriceUSD: 7.41, moq5000PriceUSD: 6.77 },
  { id: 'set-18', spec: '3x3, 4x3, 5x3, 6x3, 8x2, 10, 12 mm (16 pcs)', pcsCount: 16, packaging: 'Bag', moq100PriceUSD: 10.07, moq1000PriceUSD: 9.30, moq5000PriceUSD: 8.49 },
];

export const DEFAULT_SUPPLIER: SupplierInfo = {
  companyName: 'HardMetal Carbide Drill Tools Co., Ltd.',
  companyNameRU: 'ООО Инструменты Твердосплавных Свёрл',
  salesperson: 'Alexander Zhang / 亚历山大',
  contactPhone: '+86 138-8888-9999',
  wechatId: 'Carbide_Tools_Direct',
  whatsapp: '+86 13888889999',
  email: 'sales@carbide-drills.com',
  validityDays: 15,
  tradeTerms: 'FOB',
  note: 'Suitable for Ceramic Tile, Glass, Concrete, Brick Wall, Wood, Hard Plastic. High Hardness Carbide Tip.',
};

/**
 * Calculates unit price in USD for any custom quantity based on tiered factor rules
 */
export function calculateUnitPrice(moq100PriceUSD: number, quantity: number): { unitPriceUSD: number; factor: number; levelEN: string; levelRU: string; levelZH: string } {
  // Base cost = moq100PriceUSD / 2.49
  const baseCost = moq100PriceUSD / 2.49;

  let currentTier = DISCOUNT_TIERS[0];
  if (quantity >= 5000) {
    currentTier = DISCOUNT_TIERS[5];
  } else if (quantity >= 3000) {
    currentTier = DISCOUNT_TIERS[4];
  } else if (quantity >= 1000) {
    currentTier = DISCOUNT_TIERS[3];
  } else if (quantity >= 500) {
    currentTier = DISCOUNT_TIERS[2];
  } else if (quantity >= 300) {
    currentTier = DISCOUNT_TIERS[1];
  } else {
    currentTier = DISCOUNT_TIERS[0];
  }

  const unitPriceUSD = baseCost * currentTier.factor;
  return {
    unitPriceUSD: Number(unitPriceUSD.toFixed(2)),
    factor: currentTier.factor,
    levelEN: currentTier.levelEN,
    levelRU: currentTier.levelRU,
    levelZH: currentTier.levelZH,
  };
}

export const PRODUCT_SPECS_FEATURES = {
  materialZH: '硬质合金 (YG8 / Hard Metal Alloy)',
  materialRU: 'Твердосплавный сплав (YG8)',
  materialEN: 'Tungsten Carbide Alloy (YG8)',
  applicationsZH: '瓷砖、玻璃、大理石、砖墙、木材、塑料、薄金属',
  applicationsRU: 'Плитка, стекло, мрамор, кирпич, дерево, пластик',
  applicationsEN: 'Ceramic Tile, Glass, Marble, Brick Wall, Wood, Plastic, Light Metal',
  headDesignZH: '十字穿透三角刀头, 切削快速不崩边',
  headDesignRU: 'Крестообразный наконечник, быстрое сверление без сколов',
  headDesignEN: 'Cross Carbide Tip for smooth fast drilling without cracking edges',
};
