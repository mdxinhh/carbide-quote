import React, { useState } from 'react';
import { Currency, Language, PosterTheme, SupplierInfo, CartItem } from '../types';
import { PosterTemplate } from './PosterTemplates';
import { DEFAULT_SUPPLIER, SINGLE_PIECES_DATA, DRILL_BIT_SETS_DATA } from '../data/quotationData';
import html2canvas from 'html2canvas-pro';
import { toPng } from 'html-to-image';
import { Download, Copy, Share2, Palette, Edit3, Sparkles, Check, FileText, LayoutGrid, Flame, ShoppingBag, RefreshCw, Plus, Trash2 } from 'lucide-react';

interface PosterStudioProps {
  currency: Currency;
  language: Language;
  exchangeRate: number;
  cartItems: CartItem[];
  setCartItems?: React.Dispatch<React.SetStateAction<CartItem[]>>;
  customClientName: string;
  setCustomClientName: (name: string) => void;
}

export const PosterStudio: React.FC<PosterStudioProps> = ({
  currency,
  language,
  exchangeRate,
  cartItems,
  setCartItems,
  customClientName,
  setCustomClientName,
}) => {
  const [theme, setTheme] = useState<PosterTheme>('dark-gold');
  const [templateType, setTemplateType] = useState<'full-catalog' | 'best-sellers' | 'custom-quote' | 'tiered-pricing'>('full-catalog');
  const [posterTitle, setPosterTitle] = useState('多功能硬质合金钻头 · Commercial Quote');
  const [supplier, setSupplier] = useState<SupplierInfo>(DEFAULT_SUPPLIER);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showProductSyncDrawer, setShowProductSyncDrawer] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [generatedImgUrl, setGeneratedImgUrl] = useState<string | null>(null);

  // Download poster as PNG image
  const handleDownloadImage = async () => {
    const posterElem = document.getElementById('mobile-poster-canvas');
    if (!posterElem) return;

    try {
      setIsCapturing(true);
      let dataUrl = '';

      try {
        const canvas = await html2canvas(posterElem, {
          scale: 2, // High resolution for mobile retina screens
          useCORS: true,
          backgroundColor: null,
          logging: false,
        });
        dataUrl = canvas.toDataURL('image/png');
      } catch (proErr) {
        console.warn('html2canvas-pro failed, trying html-to-image fallback:', proErr);
        dataUrl = await toPng(posterElem, {
          quality: 0.95,
          pixelRatio: 2,
          cacheBust: true,
        });
      }

      setGeneratedImgUrl(dataUrl);

      // Trigger instant file download
      const link = document.createElement('a');
      link.download = `Carbide_Drill_Bits_Quotation_${new Date().toISOString().slice(0, 10)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error generating poster image:', err);
      alert('海报生成失败，请刷新后重试。 Poster generation failed. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  // Copy structured text quote to clipboard for instant messaging
  const handleCopyTextQuote = () => {
    const textContent = `
📄 COMMERCIAL QUOTATION / КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ / 商业报价单
Product / Продукция: Multi-functional Carbide Drill Bits / 多功能硬质合金钻头
Currency / Валюта: ${currency} (1 USD = ${exchangeRate} RMB)

📊 Tiered Volume Discounts / 阶梯折扣:
• ≥ 100 pcs: Standard Wholesale / Base x 2.49
• ≥ 1,000 pcs: Medium Wholesale / Base x 2.30
• ≥ 5,000 pcs: Large Wholesale / Base x 2.10

1️⃣ Single Pieces (3mm-12mm):
• 3mm / 4mm: 100pcs=$0.42 | 1000pcs=$0.38 | 5000pcs=$0.35
• 5mm / 6mm: 100pcs=$0.62 | 1000pcs=$0.58 | 5000pcs=$0.53
• 8mm: 100pcs=$0.83 | 1000pcs=$0.77 | 5000pcs=$0.70
• 10mm: 100pcs=$1.04 | 1000pcs=$0.96 | 5000pcs=$0.88
• 12mm: 100pcs=$1.25 | 1000pcs=$1.15 | 5000pcs=$1.05

2️⃣ Drill Bit Sets (Hot Specs):
• 4,5,6,8,10mm (5 pcs Plastic Box): 100pcs=$3.79 | 5000pcs=$3.20
• 3,4,5,6,8,10,12mm (7 pcs Box): 100pcs=$5.50 | 5000pcs=$4.64
• 10 pcs Set Box: 100pcs=$7.02 | 5000pcs=$5.92

Contact / Контакты:
Company: ${supplier.companyName}
Sales: ${supplier.salesperson}
Phone/WhatsApp: ${supplier.contactPhone}
WeChat: ${supplier.wechatId}
Trade Terms: ${supplier.tradeTerms}
    `.trim();

    navigator.clipboard.writeText(textContent);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Controls Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>📱 手机一键海报生成器 (Mobile Poster Generator)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select template, theme style, and click to export high-definition 9:16 mobile poster images or text quotes for WeChat / WhatsApp!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadImage}
              disabled={isCapturing}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isCapturing ? '生成中...' : '📸 一键下载手机海报 (Download PNG)'}</span>
            </button>

            <button
              onClick={handleCopyTextQuote}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
            >
              {copiedSuccess ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
              <span>{copiedSuccess ? '已复制到剪贴板！' : '📋 复制文字报价 (Copy Text)'}</span>
            </button>

            <button
              onClick={() => setShowSupplierModal(!showSupplierModal)}
              className="flex items-center gap-2 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>{showSupplierModal ? '关闭抬头编辑' : '编辑联系人/抬头'}</span>
            </button>

            {setCartItems && (
              <button
                onClick={() => setShowProductSyncDrawer(!showProductSyncDrawer)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  showProductSyncDrawer
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-800 text-amber-300 border-amber-500/30 hover:bg-slate-700'
                }`}
              >
                <RefreshCw className="w-4 h-4 text-amber-400" />
                <span>🔄 切换/更换同步产品 ({cartItems.length}项)</span>
              </button>
            )}
          </div>
        </div>

        {/* Template Archetype Selector */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <button
            onClick={() => setTemplateType('full-catalog')}
            className={`p-3 rounded-xl border flex items-center gap-2 font-semibold transition-all ${
              templateType === 'full-catalog'
                ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-amber-400" />
            <div className="text-left">
              <div>全系报价表海报</div>
              <div className="text-[10px] font-normal opacity-75">Full Price Catalog</div>
            </div>
          </button>

          <button
            onClick={() => setTemplateType('best-sellers')}
            className={`p-3 rounded-xl border flex items-center gap-2 font-semibold transition-all ${
              templateType === 'best-sellers'
                ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-400" />
            <div className="text-left">
              <div>爆款套件推荐</div>
              <div className="text-[10px] font-normal opacity-75">Best Sellers Highlights</div>
            </div>
          </button>

          <button
            onClick={() => setTemplateType('custom-quote')}
            className={`p-3 rounded-xl border flex items-center gap-2 font-semibold transition-all ${
              templateType === 'custom-quote'
                ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <div className="text-left">
              <div>专属客户报价单</div>
              <div className="text-[10px] font-normal opacity-75">Custom Client Order ({cartItems.length})</div>
            </div>
          </button>

          <button
            onClick={() => setTemplateType('tiered-pricing')}
            className={`p-3 rounded-xl border flex items-center gap-2 font-semibold transition-all ${
              templateType === 'tiered-pricing'
                ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4 text-amber-400" />
            <div className="text-left">
              <div>阶梯批发折扣</div>
              <div className="text-[10px] font-normal opacity-75">Wholesale Tiers</div>
            </div>
          </button>
        </div>

        {/* Theme Palette Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/60 text-xs">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-slate-400" />
            <span className="text-slate-300 font-medium">海报配色 (Theme):</span>
            <div className="flex items-center gap-1.5 ml-1">
              <button
                onClick={() => setTheme('dark-gold')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                  theme === 'dark-gold' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-950 text-amber-400 border-amber-500/30'
                }`}
              >
                工业黑金 (Dark Gold)
              </button>
              <button
                onClick={() => setTheme('clean-blue')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                  theme === 'clean-blue' ? 'bg-blue-600 text-white border-blue-400' : 'bg-slate-800 text-blue-300 border-blue-500/30'
                }`}
              >
                现代商务蓝 (Clean Blue)
              </button>
              <button
                onClick={() => setTheme('emerald-factory')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                  theme === 'emerald-factory' ? 'bg-emerald-500 text-zinc-950 border-emerald-400' : 'bg-zinc-900 text-emerald-400 border-emerald-500/30'
                }`}
              >
                工厂直供绿 (Factory Direct)
              </button>
              <button
                onClick={() => setTheme('classic-paper')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                  theme === 'classic-paper' ? 'bg-gray-200 text-gray-900 border-gray-400' : 'bg-slate-800 text-gray-300 border-slate-700'
                }`}
              >
                纸质报价风 (Classic Paper)
              </button>
            </div>
          </div>

          {/* Title Customizer Input */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label className="text-slate-400 whitespace-nowrap">海报标题:</label>
            <input
              type="text"
              value={posterTitle}
              onChange={(e) => setPosterTitle(e.target.value)}
              className="bg-slate-800 text-white text-xs border border-slate-700 rounded-lg px-2.5 py-1 focus:outline-none focus:border-amber-500 w-full md:w-64"
            />
          </div>
        </div>

        {/* Supplier Info Editor Drawer */}
        {showSupplierModal && (
          <div className="mt-4 p-4 bg-slate-800/90 rounded-xl border border-amber-500/30 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs animate-fadeIn">
            <div>
              <label className="text-slate-400 block mb-1">公司英文名 (Company EN):</label>
              <input
                type="text"
                value={supplier.companyName}
                onChange={(e) => setSupplier({ ...supplier, companyName: e.target.value })}
                className="w-full bg-slate-900 text-white p-2 rounded border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">公司俄文名 (Company RU):</label>
              <input
                type="text"
                value={supplier.companyNameRU}
                onChange={(e) => setSupplier({ ...supplier, companyNameRU: e.target.value })}
                className="w-full bg-slate-900 text-white p-2 rounded border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">业务联系人 (Sales Rep):</label>
              <input
                type="text"
                value={supplier.salesperson}
                onChange={(e) => setSupplier({ ...supplier, salesperson: e.target.value })}
                className="w-full bg-slate-900 text-white p-2 rounded border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">电话 (Phone):</label>
              <input
                type="text"
                value={supplier.contactPhone}
                onChange={(e) => setSupplier({ ...supplier, contactPhone: e.target.value })}
                className="w-full bg-slate-900 text-white p-2 rounded border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">微信 (WeChat):</label>
              <input
                type="text"
                value={supplier.wechatId}
                onChange={(e) => setSupplier({ ...supplier, wechatId: e.target.value })}
                className="w-full bg-slate-900 text-white p-2 rounded border border-slate-700"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">WhatsApp:</label>
              <input
                type="text"
                value={supplier.whatsapp}
                onChange={(e) => setSupplier({ ...supplier, whatsapp: e.target.value })}
                className="w-full bg-slate-900 text-white p-2 rounded border border-slate-700"
              />
            </div>
            {templateType === 'custom-quote' && (
              <div className="md:col-span-3">
                <label className="text-slate-400 block mb-1">专属客户名称/公司 (Client Name):</label>
                <input
                  type="text"
                  value={customClientName}
                  onChange={(e) => setCustomClientName(e.target.value)}
                  placeholder="e.g. ООО СтройИнструмент / OOO StroyInstrument"
                  className="w-full bg-slate-900 text-amber-300 font-bold p-2 rounded border border-amber-500/50"
                />
              </div>
            )}
          </div>
        )}

        {/* Product Synchronization & Switcher Drawer */}
        {showProductSyncDrawer && setCartItems && (
          <div className="mt-4 p-4 bg-slate-900 border border-amber-500/40 rounded-xl space-y-4 text-xs animate-fadeIn shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                <span className="font-bold text-white text-sm">🔄 产品实时同步与更换中心 (Synchronized Product Switcher)</span>
              </div>
              <span className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-medium">
                修改后海报、PI发票与报价器将自动联动同步
              </span>
            </div>

            {/* Cart Items Inline Switcher List */}
            <div className="space-y-2">
              {cartItems.length === 0 ? (
                <div className="text-slate-400 py-3 text-center">
                  暂无同步产品，请在下方点击选择加入，或加载标准预设。
                </div>
              ) : (
                cartItems.map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/80">
                    <span className="text-amber-400 font-mono font-bold text-xs shrink-0">#{idx + 1}</span>
                    
                    {/* Dropdown to swap product spec */}
                    <select
                      value={item.itemId}
                      onChange={(e) => {
                        const val = e.target.value;
                        const sMatch = SINGLE_PIECES_DATA.find((s) => s.id === val);
                        if (sMatch) {
                          setCartItems((prev) =>
                            prev.map((ci, i) =>
                              i === idx
                                ? { ...ci, type: 'single', itemId: sMatch.id, title: `Carbide Drill Bit ${sMatch.size}`, packaging: sMatch.packaging }
                                : ci
                            )
                          );
                          return;
                        }
                        const stMatch = DRILL_BIT_SETS_DATA.find((st) => st.id === val);
                        if (stMatch) {
                          setCartItems((prev) =>
                            prev.map((ci, i) =>
                              i === idx
                                ? { ...ci, type: 'set', itemId: stMatch.id, title: stMatch.spec, packaging: stMatch.packaging }
                                : ci
                            )
                          );
                        }
                      }}
                      className="bg-slate-900 text-amber-300 font-bold border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 flex-1 cursor-pointer"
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

                    {/* Quantity controls */}
                    <div className="flex items-center gap-1.5 justify-end">
                      <label className="text-slate-400 text-[11px]">数量:</label>
                      <input
                        type="number"
                        step="50"
                        min="100"
                        value={item.qty}
                        onChange={(e) => {
                          const v = Math.max(1, parseInt(e.target.value) || 1);
                          setCartItems((prev) => prev.map((ci, i) => (i === idx ? { ...ci, qty: v } : ci)));
                        }}
                        className="w-20 bg-slate-900 text-amber-300 font-bold text-right border border-slate-700 rounded px-2 py-1 text-xs"
                      />
                      <span className="text-slate-400 text-[10px]">pcs</span>

                      <button
                        onClick={() => setCartItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded ml-1"
                        title="移除此项"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quick Actions & Presets */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() =>
                    setCartItems((prev) => [
                      ...prev,
                      {
                        type: 'single',
                        itemId: 'single-4mm',
                        title: 'Carbide Drill Bit 6mm',
                        packaging: 'Bag',
                        qty: 500,
                      },
                    ])
                  }
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>添加一项新产品</span>
                </button>

                <button
                  onClick={() =>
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
                    ])
                  }
                  className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg text-xs font-bold border border-amber-500/30 cursor-pointer"
                >
                  ⚡ 一键载入爆款套件
                </button>

                <button
                  onClick={() =>
                    setCartItems(
                      SINGLE_PIECES_DATA.slice(0, 5).map((s) => ({
                        type: 'single',
                        itemId: s.id,
                        title: `Carbide Drill Bit ${s.size}`,
                        packaging: s.packaging,
                        qty: 500,
                      }))
                    )
                  }
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 cursor-pointer"
                >
                  📦 载入全套散钻 (3-12mm)
                </button>
              </div>

              <button
                onClick={() => setShowProductSyncDrawer(false)}
                className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-amber-400 transition-all cursor-pointer"
              >
                完成同步并预览海报
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Live Poster Preview Frame */}
      <div className="flex flex-col items-center justify-center p-2 sm:p-6 bg-slate-950/80 rounded-2xl border border-slate-800">
        <div className="mb-3 flex items-center justify-between w-full max-w-[480px] text-xs text-slate-400 px-1">
          <span>📱 手机屏幕实景预览 (Mobile Live Preview)</span>
          <span className="text-amber-400 font-medium">9:16 Format</span>
        </div>

        {/* Live Rendered Canvas Component */}
        <PosterTemplate
          theme={theme}
          currency={currency}
          language={language}
          exchangeRate={exchangeRate}
          supplier={supplier}
          customQuoteItems={cartItems}
          customClientName={customClientName}
          posterTitle={posterTitle}
          templateType={templateType}
        />

        {/* Generated Image Modal or Save Hint */}
        {generatedImgUrl && (
          <div className="mt-4 p-4 bg-slate-900 rounded-xl border border-emerald-500/30 text-center max-w-[480px] w-full animate-fadeIn">
            <div className="text-xs text-emerald-400 font-bold mb-2 flex items-center justify-center gap-1">
              <Check className="w-4 h-4" /> 海报图片已就绪！(Mobile Poster Ready)
            </div>
            <p className="text-[11px] text-slate-300 mb-3">
              如果在手机上使用，可长按下方图片保存至相册并发送给微信/WhatsApp客户：
            </p>
            <img src={generatedImgUrl} alt="Generated Poster" className="w-full rounded-lg border border-slate-700 shadow-lg" />
          </div>
        )}
      </div>
    </div>
  );
};
