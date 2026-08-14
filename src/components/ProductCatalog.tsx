import React, { useState } from 'react';
import { Currency, Language, CartItem } from '../types';
import { SINGLE_PIECES_DATA, DRILL_BIT_SETS_DATA, calculateUnitPrice } from '../data/quotationData';
import { Search, Filter, Plus, Check, ShieldCheck, ShoppingCart, Calculator, Sparkles, ArrowRight, X, FileText } from 'lucide-react';

interface ProductCatalogProps {
  currency: Currency;
  language: Language;
  exchangeRate: number;
  cartItems: CartItem[];
  setCartItems?: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onAddToCart: (item: CartItem) => void;
  setActiveTab: (tab: 'poster' | 'calculator' | 'charts' | 'catalog' | 'pi') => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  currency,
  language,
  exchangeRate,
  cartItems,
  setCartItems,
  onAddToCart,
  setActiveTab,
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'single' | 'set'>('all');
  const [filterPackage, setFilterPackage] = useState<'all' | 'Bag' | 'Plastic Box'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Quick quantity modal state
  const [selectedProductForModal, setSelectedProductForModal] = useState<any | null>(null);
  const [modalQty, setModalQty] = useState<number>(500);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  // Combined product items list
  const allProducts = [
    ...SINGLE_PIECES_DATA.map((s) => ({
      type: 'single' as const,
      id: s.id,
      title: `Single Carbide Drill Bit ${s.size}`,
      spec: s.size,
      packaging: s.packaging,
      moq100USD: s.moq100PriceUSD,
      moq1000USD: s.moq1000PriceUSD,
      moq5000USD: s.moq5000PriceUSD,
    })),
    ...DRILL_BIT_SETS_DATA.map((st) => ({
      type: 'set' as const,
      id: st.id,
      title: `Drill Bit Set: ${st.spec}`,
      spec: st.spec,
      packaging: st.packaging,
      moq100USD: st.moq100PriceUSD,
      moq1000USD: st.moq1000PriceUSD,
      moq5000USD: st.moq5000PriceUSD,
    })),
  ];

  // Filtering
  const filteredProducts = allProducts.filter((item) => {
    if (filterCategory !== 'all' && item.type !== filterCategory) return false;
    if (filterPackage !== 'all' && item.packaging !== filterPackage) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return item.title.toLowerCase().includes(q) || item.spec.toLowerCase().includes(q);
    }
    return true;
  });

  // Calculate cart summary
  let totalPcs = 0;
  let totalUSD = 0;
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
    totalUSD += unitPriceUSD * item.qty;
    totalPcs += item.qty;
  });

  // Helper to open quantity selector modal
  const handleOpenAddModal = (item: typeof allProducts[0]) => {
    setSelectedProductForModal(item);
    setModalQty(500);
  };

  // Confirm adding from modal
  const handleConfirmAdd = () => {
    if (!selectedProductForModal) return;
    onAddToCart({
      type: selectedProductForModal.type,
      itemId: selectedProductForModal.id,
      title: selectedProductForModal.title,
      packaging: selectedProductForModal.packaging,
      qty: modalQty,
    });
    setToastMessage(`✅ 已成功将「${selectedProductForModal.spec}」x ${modalQty} pcs 加入采购清单！`);
    setSelectedProductForModal(null);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Replace cart items with selected product for instant sync across app
  const handleReplaceAndSync = () => {
    if (!selectedProductForModal || !setCartItems) return;
    setCartItems([
      {
        type: selectedProductForModal.type,
        itemId: selectedProductForModal.id,
        title: selectedProductForModal.title,
        packaging: selectedProductForModal.packaging,
        qty: modalQty,
      },
    ]);
    setToastMessage(`🔄 已同步替换为单款「${selectedProductForModal.spec}」x ${modalQty} pcs！`);
    setSelectedProductForModal(null);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Check how many pcs of this item are already in cart
  const getItemQtyInCart = (itemId: string) => {
    return cartItems
      .filter((ci) => ci.itemId === itemId)
      .reduce((sum, ci) => sum + ci.qty, 0);
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-amber-500 text-slate-950 px-4 py-3 rounded-2xl shadow-2xl border border-amber-300 flex items-center gap-3 animate-bounce">
          <ShoppingCart className="w-5 h-5 font-bold" />
          <span className="text-xs font-bold">{toastMessage}</span>
          <button
            onClick={() => setActiveTab('calculator')}
            className="ml-2 px-2.5 py-1 bg-slate-950 text-amber-300 rounded-xl text-xs font-bold hover:bg-slate-900 transition-all flex items-center gap-1"
          >
            <span>去核算折扣</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Product Technical Features Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">
                {getText('硬质合金钻头 · 规格与技术参数', 'Технические характеристики свёрел', 'Carbide Drill Bit Specifications')}
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              YG8 Tungsten Carbide Alloy Tip • Cross Triangular Head • Tile, Glass, Marble, Brick, Wood, Concrete
            </p>
          </div>

          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-xs rounded-xl self-start md:self-auto">
            Total {allProducts.length} Specifications
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-lg">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={getText('搜索尺寸或套件规格...', 'Поиск по размеру...', 'Search size or spec...')}
            className="w-full bg-slate-800 text-white text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-400 ml-1" />
          <div className="flex items-center bg-slate-800 p-1 rounded-xl text-xs">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filterCategory === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              全部 (All)
            </button>
            <button
              onClick={() => setFilterCategory('single')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filterCategory === 'single' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              单支钻头
            </button>
            <button
              onClick={() => setFilterCategory('set')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                filterCategory === 'set' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              钻头套件
            </button>
          </div>

          {/* Package Filter */}
          <select
            value={filterPackage}
            onChange={(e) => setFilterPackage(e.target.value as any)}
            className="bg-slate-800 text-slate-200 text-xs border border-slate-700 rounded-xl px-3 py-1.5 focus:outline-none focus:border-amber-500"
          >
            <option value="all">包装: 全部 (All Pkg)</option>
            <option value="Bag">散装/袋装 (Bag)</option>
            <option value="Plastic Box">塑料盒 (Plastic Box)</option>
          </select>
        </div>
      </div>

      {/* Product Catalog Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-800/80 text-slate-300 uppercase text-[10px] tracking-wider border-b border-slate-700">
                <th className="py-3 px-4">{getText('分类与产品规格', 'Наименование', 'Item Specification')}</th>
                <th className="py-3 px-3 text-center">{getText('包装', 'Упаковка', 'Packaging')}</th>
                <th className="py-3 px-3 text-right">MOQ 100 ({currency})</th>
                <th className="py-3 px-3 text-right">MOQ 1,000 ({currency})</th>
                <th className="py-3 px-3 text-right">MOQ 5,000 ({currency})</th>
                <th className="py-3 px-4 text-center">{getText('快速算价', 'Действие', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.map((item, idx) => {
                const cartQty = getItemQtyInCart(item.id);

                return (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.type === 'single' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                          {item.type === 'single' ? 'Single' : 'Set'}
                        </span>
                        <span>{item.spec}</span>
                        {cartQty > 0 && (
                          <span className="px-1.5 py-0.2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-extrabold text-[10px] rounded-md">
                            已在清单 ({cartQty} pcs)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${item.packaging === 'Plastic Box' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 bg-slate-800'}`}>
                        {item.packaging}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium text-slate-300">
                      {formatPrice(item.moq100USD)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-amber-300/90">
                      {formatPrice(item.moq1000USD)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-extrabold text-amber-400">
                      {formatPrice(item.moq5000USD)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleOpenAddModal(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-amber-400" />
                        <span>{cartQty > 0 ? '+ 再加数量' : '加入清单'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Quantity Selection Modal */}
      {selectedProductForModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl relative animate-fadeIn">
            <button
              onClick={() => setSelectedProductForModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <ShoppingCart className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">加入采购核算清单</h3>
            </div>

            <div className="p-3 bg-slate-800/80 rounded-xl mb-4 text-xs space-y-1 border border-slate-700">
              <div className="text-amber-300 font-bold text-sm">{selectedProductForModal.spec}</div>
              <div className="text-slate-400">包装形态: {selectedProductForModal.packaging}</div>
              <div className="text-slate-300">
                阶梯参考: 100 pcs ({formatPrice(selectedProductForModal.moq100USD)}) | 1000 pcs ({formatPrice(selectedProductForModal.moq1000USD)}) | 5000 pcs ({formatPrice(selectedProductForModal.moq5000USD)})
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <label className="text-xs font-bold text-slate-200 block">选择采购数量 (pcs):</label>
              <input
                type="number"
                step="50"
                min="100"
                value={modalQty}
                onChange={(e) => setModalQty(Math.max(1, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-800 text-amber-300 font-black text-xl px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500"
              />

              <div className="grid grid-cols-4 gap-2 pt-1">
                {[100, 500, 1000, 5000].map((q) => (
                  <button
                    key={q}
                    onClick={() => setModalQty(q)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      modalQty === q
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {q >= 1000 ? `${q / 1000}k pcs` : `${q} pcs`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={handleConfirmAdd}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-400" />
                <span>➕ 累加到清单</span>
              </button>

              {setCartItems && (
                <button
                  onClick={handleReplaceAndSync}
                  className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>🔄 替换并同步当前产品</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Sticky Cart Bar at Bottom of Catalog */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-4xl w-[92%] bg-slate-900/95 backdrop-blur border-2 border-amber-500/50 rounded-2xl p-3 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl font-bold shadow-md">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>🛒 已选 {cartItems.length} 款规格产品</span>
                <span className="text-amber-400 font-black">共 {totalPcs.toLocaleString()} pcs</span>
              </div>
              <div className="text-xs text-slate-400">
                预估订单合计数额: <span className="text-amber-400 font-extrabold text-sm">{formatPrice(totalUSD)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('calculator')}
              className="flex-1 sm:flex-none px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg hover:from-amber-400 hover:to-amber-500 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>🧮 算价格</span>
            </button>
            <button
              onClick={() => setActiveTab('pi')}
              className="flex-1 sm:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>📄 生成 PI</span>
            </button>
            <button
              onClick={() => setActiveTab('poster')}
              className="flex-1 sm:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>📱 海报</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
