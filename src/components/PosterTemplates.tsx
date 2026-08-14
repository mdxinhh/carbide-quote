import React from 'react';
import { Currency, Language, PosterTheme, SupplierInfo, CartItem } from '../types';
import { SINGLE_PIECES_DATA, DRILL_BIT_SETS_DATA, DISCOUNT_TIERS, PRODUCT_SPECS_FEATURES } from '../data/quotationData';
import { ShieldCheck, Layers, Package, PhoneCall, CheckCircle2, Wrench } from 'lucide-react';

interface PosterTemplateProps {
  theme: PosterTheme;
  currency: Currency;
  language: Language;
  exchangeRate: number;
  supplier: SupplierInfo;
  customQuoteItems?: CartItem[];
  customClientName?: string;
  posterTitle?: string;
  templateType: 'full-catalog' | 'best-sellers' | 'custom-quote' | 'tiered-pricing';
}

export const PosterTemplate: React.FC<PosterTemplateProps> = ({
  theme,
  currency,
  language,
  exchangeRate,
  supplier,
  customQuoteItems = [],
  customClientName = '',
  posterTitle,
  templateType,
}) => {
  // Price formatting helper
  const formatPrice = (usdAmount: number) => {
    const val = usdAmount * exchangeRate;
    if (currency === 'USD') return `$${val.toFixed(2)}`;
    if (currency === 'RMB') return `¥${val.toFixed(2)}`;
    if (currency === 'RUB') return `₽${Math.round(val)}`;
    if (currency === 'EUR') return `€${val.toFixed(2)}`;
    if (currency === 'KZT') return `₸${Math.round(val).toLocaleString()}`;
    return `$${val.toFixed(2)}`;
  };

  // Language helper
  const getText = (zh: string, ru: string, en: string) => {
    if (language === 'ZH') return zh;
    if (language === 'RU') return ru;
    if (language === 'EN') return en;
    if (language === 'ZH_RU') return `${zh} / ${ru}`;
    if (language === 'ZH_EN') return `${zh} / ${en}`;
    if (language === 'RU_EN') return `${ru} / ${en}`;
    return `${zh} / ${ru}`;
  };

  // Theme styling definitions
  const themeStyles = {
    'dark-gold': {
      bg: 'bg-slate-950 text-slate-100',
      headerBg: 'bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 text-slate-950',
      cardBg: 'bg-slate-900/90 border border-amber-500/20',
      accentText: 'text-amber-400',
      accentBg: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
      tableHeaderBg: 'bg-amber-500/20 text-amber-300',
      rowEvenBg: 'bg-slate-900/50',
      rowOddBg: 'bg-slate-950/80',
      footerBg: 'bg-slate-900 border-t border-amber-500/30',
      badgeBg: 'bg-amber-500 text-slate-950',
    },
    'clean-blue': {
      bg: 'bg-slate-50 text-slate-900',
      headerBg: 'bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-800 text-white',
      cardBg: 'bg-white border border-slate-200 shadow-sm',
      accentText: 'text-blue-700',
      accentBg: 'bg-blue-50 text-blue-800 border border-blue-200',
      tableHeaderBg: 'bg-blue-50 text-blue-900',
      rowEvenBg: 'bg-slate-50/50',
      rowOddBg: 'bg-white',
      footerBg: 'bg-slate-900 text-white border-t border-slate-800',
      badgeBg: 'bg-blue-600 text-white',
    },
    'emerald-factory': {
      bg: 'bg-zinc-950 text-zinc-100',
      headerBg: 'bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 text-zinc-950',
      cardBg: 'bg-zinc-900/90 border border-emerald-500/20',
      accentText: 'text-emerald-400',
      accentBg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
      tableHeaderBg: 'bg-emerald-500/20 text-emerald-300',
      rowEvenBg: 'bg-zinc-900/50',
      rowOddBg: 'bg-zinc-950/80',
      footerBg: 'bg-zinc-900 border-t border-emerald-500/30',
      badgeBg: 'bg-emerald-500 text-zinc-950',
    },
    'classic-paper': {
      bg: 'bg-white text-gray-900',
      headerBg: 'bg-slate-900 text-white',
      cardBg: 'bg-gray-50 border border-gray-300',
      accentText: 'text-slate-900',
      accentBg: 'bg-gray-200 text-gray-900 border border-gray-400',
      tableHeaderBg: 'bg-gray-200 text-gray-900 font-bold',
      rowEvenBg: 'bg-gray-50',
      rowOddBg: 'bg-white',
      footerBg: 'bg-gray-100 text-gray-900 border-t border-gray-300',
      badgeBg: 'bg-slate-900 text-white',
    },
  }[theme];

  // Best seller selection for best-sellers template
  const bestSellerSets = DRILL_BIT_SETS_DATA.filter((s) =>
    ['set-6', 'set-7', 'set-12', 'set-13', 'set-14', 'set-15'].includes(s.id)
  );

  return (
    <div
      id="mobile-poster-canvas"
      className={`w-full max-w-[480px] mx-auto ${themeStyles.bg} rounded-2xl overflow-hidden font-sans shadow-2xl transition-all duration-300`}
      style={{ minHeight: '840px' }}
    >
      {/* 1. Poster Top Header Banner */}
      <div className={`px-5 py-5 ${themeStyles.headerBg} relative overflow-hidden`}>
        <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 opacity-15">
          <Wrench className="w-32 h-32" />
        </div>

        <div className="flex items-center justify-between mb-1">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-black/20 backdrop-blur text-white border border-white/20">
            📄 {getText('商业报价单', 'КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ', 'COMMERCIAL QUOTATION')}
          </span>
          <span className="text-[11px] font-bold opacity-90">
            1 USD = {exchangeRate} RMB
          </span>
        </div>

        <h1 className="text-xl font-black tracking-tight leading-tight mt-1">
          {posterTitle || getText('多功能硬质合金钻头', 'Универсальные свёрла', 'Multi-functional Carbide Drill Bits')}
        </h1>

        <div className="mt-2 text-xs font-semibold opacity-95 flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded">
            <ShieldCheck className="w-3 h-3" />
            YG8 Carbide Tip
          </span>
          <span className="inline-flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded">
            <Package className="w-3 h-3" />
            {getText('瓷砖/玻璃/混凝土/墙体', 'Плитка / Стекло / Кирпич', 'Tile / Glass / Brick / Concrete')}
          </span>
        </div>
      </div>

      {/* 2. Tiered Wholesale Discount Bar (At a Glance) */}
      <div className="px-4 py-3 bg-black/10 border-b border-white/10">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            {getText('📊 阶梯批量折扣表', 'Оптовые скидки от объема', 'Tiered Volume Discounts')}
          </span>
          <span className="text-[10px] opacity-75">
            {currency} ({getText('含包材包装', 'Упаковка включена', 'Packaging Included')})
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
          {DISCOUNT_TIERS.slice(0, 3).map((tier, idx) => (
            <div key={idx} className={`p-1.5 rounded-lg ${themeStyles.accentBg}`}>
              <div className="font-extrabold text-[11px]">≥ {tier.minQty.toLocaleString()} pcs</div>
              <div className="font-bold opacity-90">{getText(tier.levelZH, tier.levelRU, tier.levelEN)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Main Poster Content Depending on Template Type */}
      <div className="p-4 space-y-4">

        {/* CUSTOM QUOTE TEMPLATE */}
        {templateType === 'custom-quote' && (
          <div className={`p-4 rounded-xl ${themeStyles.cardBg} space-y-3`}>
            {/* Client Info */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                  {getText('客户专属报价', 'ДЛЯ КЛИЕНТА', 'QUOTATION FOR')}
                </span>
                <span className="text-sm font-bold text-amber-400">
                  {customClientName || getText('尊贵客户', 'Уважаемый клиент', 'Valued Customer')}
                </span>
              </div>
              <span className={`px-2 py-1 rounded text-[10px] font-bold ${themeStyles.badgeBg}`}>
                {supplier.tradeTerms} Terms
              </span>
            </div>

            {/* Custom Order Table */}
            {customQuoteItems.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`text-[10px] uppercase ${themeStyles.tableHeaderBg}`}>
                      <th className="p-2 rounded-l">{getText('规格产品', 'Товар', 'Item')}</th>
                      <th className="p-2 text-center">{getText('包装', 'Упаковка', 'Pkg')}</th>
                      <th className="p-2 text-right">{getText('数量', 'Кол-во', 'Qty')}</th>
                      <th className="p-2 text-right rounded-r">{getText('单价', 'Цена', 'Price')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {customQuoteItems.map((item, idx) => {
                      const single = SINGLE_PIECES_DATA.find(s => s.id === item.itemId);
                      const set = DRILL_BIT_SETS_DATA.find(s => s.id === item.itemId);
                      const priceUSD = single ? single.moq100PriceUSD : (set ? set.moq100PriceUSD : 0);
                      return (
                        <tr key={idx} className={idx % 2 === 0 ? themeStyles.rowEvenBg : themeStyles.rowOddBg}>
                          <td className="p-2 font-medium">{item.title}</td>
                          <td className="p-2 text-center text-[10px] opacity-80">{item.packaging}</td>
                          <td className="p-2 text-right font-bold">{item.qty} pcs</td>
                          <td className={`p-2 text-right font-extrabold ${themeStyles.accentText}`}>
                            {formatPrice(priceUSD)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-xs text-slate-400">
                {getText('请先在计算器中添加订单明细', 'Добавьте товары в калькуляторе', 'Please add items in calculator first')}
              </div>
            )}
          </div>
        )}

        {/* FULL CATALOG TEMPLATE (Both Singles and Sets) */}
        {(templateType === 'full-catalog' || templateType === 'tiered-pricing') && (
          <>
            {/* Single Pieces Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1 text-amber-400">
                  <span>1️⃣ {getText('单支钻头价格表', 'Одиночные свёрла', 'Single Pieces')}</span>
                </h3>
                <span className="text-[10px] opacity-75">{getText('单支散装/Bag', 'Пакет', 'Bag Package')}</span>
              </div>

              <div className="rounded-xl overflow-hidden border border-white/10 text-[11px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`${themeStyles.tableHeaderBg} text-[10px]`}>
                      <th className="p-1.5 pl-2">{getText('尺寸 Size', 'Размер', 'Size')}</th>
                      <th className="p-1.5 text-right">MOQ 100</th>
                      <th className="p-1.5 text-right">MOQ 1,000</th>
                      <th className="p-1.5 text-right pr-2">MOQ 5,000</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {SINGLE_PIECES_DATA.map((item, idx) => (
                      <tr key={item.id} className={idx % 2 === 0 ? themeStyles.rowEvenBg : themeStyles.rowOddBg}>
                        <td className="p-1.5 pl-2 font-bold">{item.size}</td>
                        <td className="p-1.5 text-right font-medium">{formatPrice(item.moq100PriceUSD)}</td>
                        <td className="p-1.5 text-right font-semibold text-amber-300/90">{formatPrice(item.moq1000PriceUSD)}</td>
                        <td className={`p-1.5 text-right pr-2 font-extrabold ${themeStyles.accentText}`}>
                          {formatPrice(item.moq5000PriceUSD)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Drill Bit Sets Section */}
            <div>
              <div className="flex items-center justify-between mb-2 mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1 text-amber-400">
                  <span>2️⃣ {getText('钻头套件价格表', 'Наборы свёрел', 'Drill Bit Sets')}</span>
                </h3>
                <span className="text-[10px] opacity-75">{getText('袋装 / 塑料盒', 'Пакет / Бокс', 'Bag / Box')}</span>
              </div>

              <div className="rounded-xl overflow-hidden border border-white/10 text-[10px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`${themeStyles.tableHeaderBg}`}>
                      <th className="p-1.5 pl-2">{getText('组合内容', 'Состав набора', 'Set Spec')}</th>
                      <th className="p-1.5 text-center">{getText('包装', 'Упак.', 'Pkg')}</th>
                      <th className="p-1.5 text-right">100 pcs</th>
                      <th className="p-1.5 text-right">1,000 pcs</th>
                      <th className="p-1.5 text-right pr-2">5,000 pcs</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {DRILL_BIT_SETS_DATA.map((set, idx) => (
                      <tr key={set.id} className={idx % 2 === 0 ? themeStyles.rowEvenBg : themeStyles.rowOddBg}>
                        <td className="p-1.5 pl-2 font-semibold">
                          {set.spec}
                        </td>
                        <td className="p-1.5 text-center">
                          <span className={`px-1 rounded text-[9px] ${set.packaging === 'Plastic Box' ? 'bg-amber-500/20 text-amber-300' : 'opacity-70'}`}>
                            {set.packaging === 'Plastic Box' ? 'Box' : 'Bag'}
                          </span>
                        </td>
                        <td className="p-1.5 text-right font-medium">{formatPrice(set.moq100PriceUSD)}</td>
                        <td className="p-1.5 text-right font-semibold text-amber-300/90">{formatPrice(set.moq1000PriceUSD)}</td>
                        <td className={`p-1.5 text-right pr-2 font-extrabold ${themeStyles.accentText}`}>
                          {formatPrice(set.moq5000PriceUSD)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* BEST SELLERS TEMPLATE */}
        {templateType === 'best-sellers' && (
          <div className="space-y-3">
            <div className="text-center py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs font-bold text-amber-400">
              🔥 {getText('热销爆款套件大放价 (精选推荐)', 'Хиты продаж: Наборы свёрел', 'Best-Selling Drill Bit Sets')}
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-xs">
              {bestSellerSets.map((set) => (
                <div key={set.id} className={`p-3 rounded-xl ${themeStyles.cardBg} flex items-center justify-between`}>
                  <div>
                    <div className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                      <span>{set.spec}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-normal">
                        {set.packaging}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {getText('适用于磁砖/大理石/高硬度钻孔', 'Для всех видов плитки и бетона', 'Multi-material high speed drilling')}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] opacity-75">{getText('大宗批发价', 'Опт от 5000', '5000 pcs Price')}</div>
                    <div className={`text-base font-extrabold ${themeStyles.accentText}`}>
                      {formatPrice(set.moq5000PriceUSD)}
                    </div>
                    <div className="text-[9px] opacity-60 line-through">
                      100 pcs: {formatPrice(set.moq100PriceUSD)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Product Specs Feature Banner */}
        <div className={`p-3 rounded-xl bg-black/20 border border-white/10 text-[10px] space-y-1`}>
          <div className="font-bold text-amber-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {getText('核心优势与参数 Specs', 'Преимущества', 'Key Features')}
          </div>
          <div className="text-slate-300">
            • {PRODUCT_SPECS_FEATURES.headDesignZH}
          </div>
          <div className="text-slate-300 opacity-90">
            • {PRODUCT_SPECS_FEATURES.applicationsZH}
          </div>
        </div>

      </div>

      {/* 4. Contact & Footer Banner */}
      <div className={`p-4 ${themeStyles.footerBg} text-xs space-y-2`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-sm">{supplier.companyName}</div>
            <div className="text-[10px] opacity-80">{supplier.companyNameRU}</div>
          </div>
          <div className="text-right text-[10px] opacity-80">
            <div>Valid: {supplier.validityDays} Days</div>
            <div className="font-bold text-amber-400">{supplier.tradeTerms} Terms</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/10">
          <div className="flex items-center gap-1">
            <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-medium">{supplier.salesperson}</span>
          </div>
          <div className="text-right font-medium text-amber-300">
            Tel: {supplier.contactPhone}
          </div>
          <div className="text-[10px] opacity-80">
            WeChat: <span className="font-bold">{supplier.wechatId}</span>
          </div>
          <div className="text-[10px] opacity-80 text-right">
            WhatsApp: <span className="font-bold">{supplier.whatsapp}</span>
          </div>
        </div>

        <div className="text-center pt-2 text-[9px] opacity-50 uppercase tracking-widest">
          {getText('扫码联系 / 长按保存手机图片一键发送客户', 'Сохраните изображение для отправки', 'Save poster as image & send to clients')}
        </div>
      </div>
    </div>
  );
};
