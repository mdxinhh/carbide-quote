import React, { useState } from 'react';
import { Currency, Language, CartItem } from '../types';
import { SINGLE_PIECES_DATA, DRILL_BIT_SETS_DATA, DISCOUNT_TIERS, calculateUnitPrice } from '../data/quotationData';
import { Plus, Trash2, ShoppingCart, ArrowRight, Zap, Calculator, Sparkles, Check, Copy, FileText, FileCheck } from 'lucide-react';

interface QuoteCalculatorProps {
  currency: Currency;
  language: Language;
  exchangeRate: number;
  cartItems: CartItem[];
  setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  customClientName: string;
  setCustomClientName: (name: string) => void;
  onGeneratePoster: () => void;
  onGeneratePI?: () => void;
  onGenerateQuotationSheet?: () => void;
}

export const QuoteCalculator: React.FC<QuoteCalculatorProps> = ({
  currency,
  language,
  exchangeRate,
  cartItems,
  setCartItems,
  customClientName,
  setCustomClientName,
  onGeneratePoster,
  onGeneratePI,
  onGenerateQuotationSheet,
}) => {
  const [selectedType, setSelectedType] = useState<'single' | 'set'>('single');
  const [selectedSingleId, setSelectedSingleId] = useState(SINGLE_PIECES_DATA[3].id); // default 6mm
  const [selectedSetId, setSelectedSetId] = useState(DRILL_BIT_SETS_DATA[6].id); // default 5-pc box
  const [addQty, setAddQty] = useState(500);
  const [copiedSuccess, setCopiedSuccess] = useState(false);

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

  // Language text helper
  const getText = (zh: string, ru: string, en: string) => {
    if (language === 'ZH') return zh;
    if (language === 'RU') return ru;
    if (language === 'EN') return en;
    return `${zh} / ${ru}`;
  };

  // Add selected item to cart
  const handleAddToCart = () => {
    if (selectedType === 'single') {
      const item = SINGLE_PIECES_DATA.find((s) => s.id === selectedSingleId);
      if (!item) return;
      const newItem: CartItem = {
        type: 'single',
        itemId: item.id,
        title: `Carbide Drill Bit ${item.size}`,
        packaging: item.packaging,
        qty: addQty,
      };
      setCartItems((prev) => [...prev, newItem]);
    } else {
      const item = DRILL_BIT_SETS_DATA.find((s) => s.id === selectedSetId);
      if (!item) return;
      const newItem: CartItem = {
        type: 'set',
        itemId: item.id,
        title: item.spec,
        packaging: item.packaging,
        qty: addQty,
      };
      setCartItems((prev) => [...prev, newItem]);
    }
  };

  // Remove item
  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Update item quantity directly
  const handleUpdateQty = (index: number, newQty: number) => {
    const validQty = Math.max(1, newQty);
    setCartItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, qty: validQty } : item))
    );
  };

  // Swap product specification directly in cart row
  const handleSwapProductSpec = (index: number, newFullId: string) => {
    // Check if single
    const singleMatch = SINGLE_PIECES_DATA.find((s) => s.id === newFullId);
    if (singleMatch) {
      setCartItems((prev) =>
        prev.map((item, i) =>
          i === index
            ? {
                ...item,
                type: 'single',
                itemId: singleMatch.id,
                title: `Carbide Drill Bit ${singleMatch.size}`,
                packaging: singleMatch.packaging,
              }
            : item
        )
      );
      return;
    }

    // Check if set
    const setMatch = DRILL_BIT_SETS_DATA.find((st) => st.id === newFullId);
    if (setMatch) {
      setCartItems((prev) =>
        prev.map((item, i) =>
          i === index
            ? {
                ...item,
                type: 'set',
                itemId: setMatch.id,
                title: setMatch.spec,
                packaging: setMatch.packaging,
              }
            : item
        )
      );
      return;
    }
  };

  // Preset Load Helpers for instant product switching
  const handleLoadBestSellerPreset = () => {
    setCartItems([
      {
        type: 'set',
        itemId: 'set-7',
        title: '4, 5, 6, 8, 10 mm (5 pcs)',
        packaging: 'Plastic Box',
        qty: 1000,
      },
      {
        type: 'set',
        itemId: 'set-13',
        title: '3, 4, 5, 6, 8, 10, 12 mm (7 pcs)',
        packaging: 'Plastic Box',
        qty: 500,
      },
      {
        type: 'single',
        itemId: 'single-4mm',
        title: 'Carbide Drill Bit 6mm',
        packaging: 'Bag',
        qty: 1000,
      },
    ]);
  };

  const handleLoadAllSinglesPreset = () => {
    setCartItems(
      SINGLE_PIECES_DATA.slice(0, 5).map((s) => ({
        type: 'single',
        itemId: s.id,
        title: `Carbide Drill Bit ${s.size}`,
        packaging: s.packaging,
        qty: 500,
      }))
    );
  };

  // Total calculation logic
  let totalQtyPcs = 0;
  let totalPriceUSD = 0;

  cartItems.forEach((item) => {
    let baseMOQ100USD = 0;
    if (item.type === 'single') {
      const s = SINGLE_PIECES_DATA.find((p) => p.id === item.itemId);
      if (s) baseMOQ100USD = s.moq100PriceUSD;
    } else {
      const st = DRILL_BIT_SETS_DATA.find((p) => p.id === item.itemId);
      if (st) baseMOQ100USD = st.moq100PriceUSD;
    }

    const { unitPriceUSD } = calculateUnitPrice(baseMOQ100USD, item.qty);
    totalPriceUSD += unitPriceUSD * item.qty;
    totalQtyPcs += item.qty;
  });

  // Calculate current total tier achieved
  let activeTier = DISCOUNT_TIERS[0];
  if (totalQtyPcs >= 5000) activeTier = DISCOUNT_TIERS[5];
  else if (totalQtyPcs >= 3000) activeTier = DISCOUNT_TIERS[4];
  else if (totalQtyPcs >= 1000) activeTier = DISCOUNT_TIERS[3];
  else if (totalQtyPcs >= 500) activeTier = DISCOUNT_TIERS[2];
  else if (totalQtyPcs >= 300) activeTier = DISCOUNT_TIERS[1];

  // Next tier progress
  let nextTier = DISCOUNT_TIERS.find((t) => t.minQty > totalQtyPcs);
  const qtyToNextTier = nextTier ? nextTier.minQty - totalQtyPcs : 0;

  // Approx weight calculation (approx 0.025 kg per drill bit)
  const approxWeightKg = Math.round(totalQtyPcs * 0.035 * 10) / 10;

  // Copy order text summary
  const handleCopyOrderText = () => {
    let orderText = `🛒 ORDER QUOTATION / ЗАКАЗ-СПЕЦИФИКАЦИЯ\nClient: ${customClientName || 'Valued Buyer'}\nCurrency: ${currency} (1 USD = ${exchangeRate} RMB)\n\nItems:\n`;
    cartItems.forEach((item, i) => {
      let baseMOQ100USD = 0;
      if (item.type === 'single') {
        const s = SINGLE_PIECES_DATA.find((p) => p.id === item.itemId);
        if (s) baseMOQ100USD = s.moq100PriceUSD;
      } else {
        const st = DRILL_BIT_SETS_DATA.find((p) => p.id === item.itemId);
        if (st) baseMOQ100USD = st.moq100PriceUSD;
      }
      const { unitPriceUSD } = calculateUnitPrice(baseMOQ100USD, item.qty);
      orderText += `${i + 1}. ${item.title} (${item.packaging}) x ${item.qty} pcs @ ${formatPrice(unitPriceUSD)} = ${formatPrice(unitPriceUSD * item.qty)}\n`;
    });
    orderText += `\nTotal Quantity: ${totalQtyPcs.toLocaleString()} pcs\nTotal Amount: ${formatPrice(totalPriceUSD)}\nTier Level: ${activeTier.levelEN}\nApprox Weight: ~${approxWeightKg} kg`;

    navigator.clipboard.writeText(orderText);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Column: Item Selection & Add Panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
            <Calculator className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">
              {getText('选择产品与算价数量', 'Выбор товара и количества', 'Select Product & Quantity')}
            </h2>
          </div>

          {/* Type Selector (Single or Set) */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              onClick={() => setSelectedType('single')}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedType === 'single'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              1️⃣ {getText('单支散钻 (Single Bit)', 'Одиночные свёрла', 'Single Bit')}
            </button>
            <button
              onClick={() => setSelectedType('set')}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedType === 'set'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              2️⃣ {getText('钻头套件 (Drill Bit Set)', 'Наборы свёрел', 'Drill Bit Set')}
            </button>
          </div>

          {/* Product Dropdown Select */}
          {selectedType === 'single' ? (
            <div className="space-y-3 mb-4">
              <label className="text-xs font-medium text-slate-300 block">
                {getText('选择单支规格 (Size):', 'Выберите размер:', 'Select Size:')}
              </label>
              <select
                value={selectedSingleId}
                onChange={(e) => setSelectedSingleId(e.target.value)}
                className="w-full bg-slate-800 text-white text-xs border border-slate-700 rounded-xl p-3 focus:outline-none focus:border-amber-500"
              >
                {SINGLE_PIECES_DATA.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.size} ({item.packaging}) - MOQ 100: ${item.moq100PriceUSD.toFixed(2)} / MOQ 5000: ${item.moq5000PriceUSD.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              <label className="text-xs font-medium text-slate-300 block">
                {getText('选择套件规格 (Set Specification):', 'Выберите набор:', 'Select Set:')}
              </label>
              <select
                value={selectedSetId}
                onChange={(e) => setSelectedSetId(e.target.value)}
                className="w-full bg-slate-800 text-white text-xs border border-slate-700 rounded-xl p-3 focus:outline-none focus:border-amber-500"
              >
                {DRILL_BIT_SETS_DATA.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.spec} [{item.packaging}] - MOQ 100: ${item.moq100PriceUSD.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Quantity Input & Preset Tier Quick Buttons */}
          <div className="space-y-2 mb-5">
            <label className="text-xs font-medium text-slate-300 block flex items-center justify-between">
              <span>{getText('计划采购数量 (pcs):', 'Количество (шт):', 'Purchase Quantity (pcs):')}</span>
              <span className="text-[10px] text-amber-400 font-bold">MOQ ≥ 100 pcs</span>
            </label>

            <input
              type="number"
              step="50"
              min="100"
              value={addQty}
              onChange={(e) => setAddQty(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-800 text-amber-400 font-extrabold text-lg border border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500"
            />

            {/* Quick Tier Buttons */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[100, 500, 1000, 5000].map((qtyVal) => (
                <button
                  key={qtyVal}
                  onClick={() => setAddQty(qtyVal)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-all ${
                    addQty === qtyVal
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {qtyVal >= 1000 ? `${qtyVal / 1000}k pcs` : `${qtyVal} pcs`}
                </button>
              ))}
            </div>
          </div>

          {/* Add To Quote Button */}
          <button
            onClick={handleAddToCart}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{getText('加入采购清单 (Add to Quote)', 'Добавить в заказ', 'Add to Quote')}</span>
          </button>
        </div>

        {/* Client Name Input Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs space-y-2">
          <label className="text-slate-300 font-semibold block">
            {getText('专属客户名称/抬头发票 (Client Name):', 'Имя клиента / Компания:', 'Client / Company Name:')}
          </label>
          <input
            type="text"
            value={customClientName}
            onChange={(e) => setCustomClientName(e.target.value)}
            placeholder="e.g. ООО ПромИнструмент Москва"
            className="w-full bg-slate-800 text-amber-300 font-semibold p-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Right Column: Order Itemization & Tier Unlock Summary */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Tier Unlock Progress Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-amber-500/30 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-xs font-bold text-white">
                {getText('当前起订量折扣级别:', 'Текущий уровень скидки:', 'Active Wholesale Tier:')}
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs">
              {getText(activeTier.levelZH, activeTier.levelRU, activeTier.levelEN)}
            </span>
          </div>

          <p className="text-xs text-slate-300 mb-3">
            {getText(
              `已选总量: ${totalQtyPcs.toLocaleString()} pcs (折扣系数 Base × ${activeTier.factor})`,
              `Всего товаров: ${totalQtyPcs.toLocaleString()} шт. (Коэффициент ${activeTier.factor})`,
              `Total Order Qty: ${totalQtyPcs.toLocaleString()} pcs (Factor Base × ${activeTier.factor})`
            )}
          </p>

          {/* Progress Bar to next tier */}
          {nextTier && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>{getText(`再加 ${qtyToNextTier.toLocaleString()} pcs 可解锁下一阶梯:`, `Ещё ${qtyToNextTier.toLocaleString()} шт до уровня:`, `Add ${qtyToNextTier.toLocaleString()} pcs to reach:`)}</span>
                <span className="text-amber-400 font-bold">{getText(nextTier.levelZH, nextTier.levelRU, nextTier.levelEN)}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                <div
                  className="bg-gradient-to-r from-amber-500 to-emerald-400 h-2 transition-all duration-500"
                  style={{ width: `${Math.min(100, (totalQtyPcs / nextTier.minQty) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Order Itemization Cart Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">
                {getText('报价清单与核算 (Order Itemization)', 'Спецификация заказа', 'Quotation Itemization')}
              </h3>
            </div>
            {cartItems.length > 0 && (
              <button
                onClick={() => setCartItems([])}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium"
              >
                {getText('清空清单', 'Очистить', 'Clear All')}
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs space-y-3">
              <ShoppingCart className="w-10 h-10 mx-auto text-slate-700" />
              <p>{getText('暂无采购明细，请在左侧选择产品并加入清单', 'Список пуст. Добавьте товары слева', 'Cart is empty. Please add items on left.')}</p>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  onClick={handleLoadBestSellerPreset}
                  className="px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold hover:bg-amber-500/30"
                >
                  ⚡ 一键载入爆款组合
                </button>
                <button
                  onClick={handleLoadAllSinglesPreset}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs font-medium hover:bg-slate-700"
                >
                  📦 载入常用散钻清单
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                      <th className="py-2 px-2">{getText('产品规格 (点击可直接同步切换)', 'Наименование', 'Item (Click to Switch)')}</th>
                      <th className="py-2 px-2 text-center">{getText('包装', 'Упак.', 'Packaging')}</th>
                      <th className="py-2 px-2 text-right">{getText('数量', 'Кол-во', 'Qty')}</th>
                      <th className="py-2 px-2 text-right">{getText('阶梯单价', 'Цена/шт', 'Unit Price')}</th>
                      <th className="py-2 px-2 text-right">{getText('小计', 'Сумма', 'Subtotal')}</th>
                      <th className="py-2 px-1 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {cartItems.map((item, idx) => {
                      let baseMOQ100USD = 0;
                      if (item.type === 'single') {
                        const s = SINGLE_PIECES_DATA.find((p) => p.id === item.itemId);
                        if (s) baseMOQ100USD = s.moq100PriceUSD;
                      } else {
                        const st = DRILL_BIT_SETS_DATA.find((p) => p.id === item.itemId);
                        if (st) baseMOQ100USD = st.moq100PriceUSD;
                      }

                      const { unitPriceUSD } = calculateUnitPrice(baseMOQ100USD, item.qty);
                      const subtotalUSD = unitPriceUSD * item.qty;

                      return (
                        <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-2.5 px-2 font-semibold text-white">
                            <select
                              value={item.itemId}
                              onChange={(e) => handleSwapProductSpec(idx, e.target.value)}
                              className="w-full bg-slate-950 text-amber-300 font-bold border border-slate-700/80 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-amber-500 cursor-pointer"
                              title="点击可直接同步切换更换产品"
                            >
                              <optgroup label="1️⃣ 钻头套件 (Drill Bit Sets)">
                                {DRILL_BIT_SETS_DATA.map((st) => (
                                  <option key={st.id} value={st.id}>
                                    套件: {st.spec} ({st.packaging})
                                  </option>
                                ))}
                              </optgroup>
                              <optgroup label="2️⃣ 单支散钻 (Single Pieces)">
                                {SINGLE_PIECES_DATA.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    单支: {s.size} ({s.packaging})
                                  </option>
                                ))}
                              </optgroup>
                            </select>
                          </td>
                          <td className="py-2.5 px-2 text-center text-slate-400">{item.packaging}</td>
                          <td className="py-2.5 px-2 text-right font-bold text-amber-300">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleUpdateQty(idx, item.qty - 100)}
                                className="w-5 h-5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded flex items-center justify-center text-xs font-bold"
                                title="减 100"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                step="50"
                                min="100"
                                value={item.qty}
                                onChange={(e) => handleUpdateQty(idx, parseInt(e.target.value) || 1)}
                                className="w-16 bg-slate-800 text-amber-300 font-bold text-right text-xs px-1 py-0.5 rounded border border-slate-700 focus:outline-none focus:border-amber-500"
                              />
                              <button
                                onClick={() => handleUpdateQty(idx, item.qty + 100)}
                                className="w-5 h-5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded flex items-center justify-center text-xs font-bold"
                                title="加 100"
                              >
                                +
                              </button>
                              <span className="text-[10px] text-slate-500 ml-0.5">pcs</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-300 font-mono">{formatPrice(unitPriceUSD)}</td>
                          <td className="py-2.5 px-2 text-right font-extrabold text-amber-400 font-mono">{formatPrice(subtotalUSD)}</td>
                          <td className="py-2.5 px-1 text-center">
                            <button
                              onClick={() => handleRemoveItem(idx)}
                              className="p-1 hover:bg-slate-800 text-slate-500 hover:text-rose-400 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Order Total Footer Bar */}
              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-400 space-y-0.5">
                  <div>
                    {getText('预估货物重量:', 'Вес заказа:', 'Approx Weight:')} <span className="text-slate-200 font-bold">~{approxWeightKg} kg</span>
                  </div>
                  <div>
                    {getText('结算币种:', 'Валюта:', 'Currency:')} <span className="text-amber-400 font-bold">{currency}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-400">{getText('订单合计数额 (Total):', 'Итого к оплате:', 'Total Quotation:')}</div>
                  <div className="text-2xl font-black text-amber-400 tracking-tight">
                    {formatPrice(totalPriceUSD)}
                  </div>
                </div>
              </div>

              {/* Action Buttons for Cart */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-2">
                {onGenerateQuotationSheet && (
                  <button
                    onClick={onGenerateQuotationSheet}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
                  >
                    <FileCheck className="w-4 h-4" />
                    <span>📋 {getText('生成商务报价单 Sheet', 'Создать Комм. Предложение', 'Generate Quotation')}</span>
                  </button>
                )}

                {onGeneratePI && (
                  <button
                    onClick={onGeneratePI}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 cursor-pointer transition-all"
                  >
                    <FileText className="w-4 h-4" />
                    <span>📄 {getText('生成 PI 形式发票合同', 'Создать PI Инвойс', 'Generate PI Invoice')}</span>
                  </button>
                )}

                <button
                  onClick={onGeneratePoster}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 cursor-pointer transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>📱 {getText('生成手机海报', 'Создать плакат', 'Generate Poster')}</span>
                </button>

                <button
                  onClick={handleCopyOrderText}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
                >
                  {copiedSuccess ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
                  <span>{copiedSuccess ? '复制成功！' : getText('复制订单文本', 'Копировать заказ', 'Copy Text Order')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
