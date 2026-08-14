import React, { useState, useRef } from 'react';
import { Currency, Language, CartItem, SupplierInfo } from '../types';
import { DEFAULT_SUPPLIER, SINGLE_PIECES_DATA, DRILL_BIT_SETS_DATA, calculateUnitPrice } from '../data/quotationData';
import { toPng } from 'html-to-image';
import { exportElementToPDF } from '../utils/pdfExport';
import { 
  FileCheck, 
  Printer, 
  Download, 
  Edit3, 
  Package, 
  RefreshCw, 
  Plus, 
  Trash2, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Globe, 
  Calendar, 
  ShieldAlert, 
  CheckCircle2, 
  Share2, 
  Sparkles, 
  Calculator, 
  FileText,
  Loader2 
} from 'lucide-react';

interface QuotationSheetProps {
  currency: Currency;
  language: Language;
  exchangeRate: number;
  cartItems: CartItem[];
  setCartItems?: React.Dispatch<React.SetStateAction<CartItem[]>>;
  customClientName: string;
  setCustomClientName: (name: string) => void;
  onNavigateTab: (tab: 'poster' | 'calculator' | 'charts' | 'catalog' | 'pi') => void;
}

export const QuotationSheet: React.FC<QuotationSheetProps> = ({
  currency,
  language,
  exchangeRate,
  cartItems,
  setCartItems,
  customClientName,
  setCustomClientName,
  onNavigateTab,
}) => {
  const [supplier, setSupplier] = useState<SupplierInfo>(DEFAULT_SUPPLIER);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showProductSyncDrawer, setShowProductSyncDrawer] = useState(false);

  // Quotation Sheet metadata
  const [quoNumber, setQuoNumber] = useState(`QUO-2026${new Date().toISOString().slice(5, 10).replace('-', '')}-09`);
  const [quoDate, setQuoDate] = useState(new Date().toISOString().slice(0, 10));
  const [validityDays, setValidityDays] = useState(30);
  const [incoterm, setIncoterm] = useState<'FOB Shanghai' | 'EXW Factory' | 'CIF Main Port' | 'DDP Line'>('FOB Shanghai');
  const [paymentTerm, setPaymentTerm] = useState('30% T/T Deposit, 70% Balance before shipment');
  const [leadTime, setLeadTime] = useState('15-25 Working Days');
  const [customRemarks, setCustomRemarks] = useState('Prices include standard export packaging. Custom laser logo branding available for order > 2,000 pcs.');

  const [quoLangMode, setQuoLangMode] = useState<'EN_ZH' | 'ZH_RU' | 'EN' | 'RU' | 'ZH'>('EN_ZH');
  const [isExporting, setIsExporting] = useState(false);
  const [pdfStatus, setPdfStatus] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Direct High Quality PDF Export Handler
  const handleExportPDF = async () => {
    if (!sheetRef.current) return;
    try {
      setIsExporting(true);
      const safeCompany = customClientName.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, '_');
      const fileName = `COMMERCIAL_QUOTATION_${quoNumber}_${safeCompany}.pdf`;

      await exportElementToPDF(sheetRef.current, fileName, {
        onProgress: (status) => setPdfStatus(status),
      });
    } catch (err) {
      console.error('Export PDF failed:', err);
      alert('PDF 导出遭遇浏览器限制，您也可以直接通过“打印存为PDF”按钮进行另存为。');
    } finally {
      setIsExporting(false);
      setPdfStatus(null);
    }
  };

  const sheetRef = useRef<HTMLDivElement>(null);

  // Language helper
  const getText = (zh: string, ru: string, en: string) => {
    if (quoLangMode === 'ZH') return zh;
    if (quoLangMode === 'RU') return ru;
    if (quoLangMode === 'EN') return en;
    if (quoLangMode === 'ZH_RU') return `${zh} / ${ru}`;
    return `${en} (${zh})`;
  };

  // Currency symbol & formatting
  const getSymbol = () => {
    switch (currency) {
      case 'USD': return '$';
      case 'RMB': return '¥';
      case 'RUB': return '₽';
      case 'EUR': return '€';
      case 'KZT': return '₸';
      default: return '$';
    }
  };

  const formatPrice = (usdAmount: number) => {
    const converted = usdAmount * exchangeRate;
    if (currency === 'RUB' || currency === 'KZT') {
      return `${getSymbol()} ${Math.round(converted).toLocaleString()}`;
    }
    return `${getSymbol()} ${converted.toFixed(2)}`;
  };

  // Calculations
  let grandTotalQty = 0;
  let grandTotalUSD = 0;
  const itemRows = cartItems.map((item) => {
    let baseMOQ100USD = 3.79;
    if (item.type === 'single') {
      const s = SINGLE_PIECES_DATA.find((p) => p.id === item.itemId);
      if (s) baseMOQ100USD = s.moq100PriceUSD;
    } else {
      const st = DRILL_BIT_SETS_DATA.find((p) => p.id === item.itemId);
      if (st) baseMOQ100USD = st.moq100PriceUSD;
    }

    const { unitPriceUSD } = calculateUnitPrice(baseMOQ100USD, item.qty);
    const unitUSD = item.customPriceUSD !== undefined ? item.customPriceUSD : unitPriceUSD;
    const subtotalUSD = unitUSD * item.qty;
    grandTotalQty += item.qty;
    grandTotalUSD += subtotalUSD;
    return {
      ...item,
      unitUSD,
      subtotalUSD,
    };
  });

  // Calculate estimated gross weight (approx 0.035kg per piece average)
  const estTotalWeightKg = Math.round(grandTotalQty * 0.035 * 10) / 10;

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Export PNG Image
  const handleExportPNG = async () => {
    if (!sheetRef.current) return;
    try {
      setIsExporting(true);
      const dataUrl = await toPng(sheetRef.current, {
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `COMMERCIAL_QUOTATION_${quoNumber}_${customClientName.replace(/\s+/g, '_')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed', err);
      alert('图片导出失败，您可直接选择网页另存为PDF或使用打印功能');
    } finally {
      setIsExporting(false);
    }
  };

  // Copy link or quote text
  const handleCopySummary = () => {
    const text = `📋 【OFFICIAL COMMERCIAL QUOTATION / 商务报价单】\nQuotation No: ${quoNumber}\nClient: ${customClientName}\nTotal Items: ${cartItems.length} pcs\nTotal Qty: ${grandTotalQty.toLocaleString()} pcs\nGrand Total: ${formatPrice(grandTotalUSD)} (${currency})\nIncoterm: ${incoterm}\nValidity: ${validityDays} Days\nSupplier: ${supplier.companyName}\nContact: ${supplier.salesperson} (WhatsApp/WeChat: ${supplier.whatsapp})`;
    navigator.clipboard.writeText(text);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Control Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl text-slate-100 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>正式商务报价单 Sheet (Official Commercial Quotation)</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/20">
                  Dual Format / 国际发货规格
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                面向国内外客户的正式商务报价单。支持一键打印/导出高清PNG，实时同步产品与汇率。
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {setCartItems && (
              <button
                onClick={() => setShowProductSyncDrawer(!showProductSyncDrawer)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                  showProductSyncDrawer
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-800 text-amber-300 border-amber-500/30 hover:bg-slate-700'
                }`}
              >
                <RefreshCw className="w-4 h-4 text-amber-400" />
                <span>🔄 切换/同步产品 ({cartItems.length}项)</span>
              </button>
            )}

            <button
              onClick={() => setShowSupplierModal(!showSupplierModal)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4 text-slate-400" />
              <span>{showSupplierModal ? '关闭公司抬头设置' : '编辑卖方公司/联系人'}</span>
            </button>

            <button
              onClick={handleCopySummary}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4 text-slate-400" />
              <span>{copiedNotice ? '✓ 文本已复制!' : '复制报价摘要'}</span>
            </button>

            <button
              onClick={handleExportPNG}
              disabled={isExporting}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting && !pdfStatus ? '生成中...' : '导出高清图片 PNG'}</span>
            </button>

            {/* Direct High Quality PDF Export */}
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {isExporting && pdfStatus ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
              ) : (
                <FileCheck className="w-4 h-4" />
              )}
              <span>{pdfStatus || '📄 导出 PDF 报价单'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-slate-400" />
              <span>🖨️ 打印/存为PDF</span>
            </button>
          </div>
        </div>

        {/* Quick Toolbar: Language & Meta Adjustments */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <label className="text-slate-400 font-medium">报价单语言:</label>
              <select
                value={quoLangMode}
                onChange={(e) => setQuoLangMode(e.target.value as any)}
                className="bg-slate-900 text-amber-300 font-bold border border-slate-700 rounded-lg px-2 py-1 text-xs focus:outline-none cursor-pointer"
              >
                <option value="EN_ZH">中/英双语 (English / 中文)</option>
                <option value="ZH_RU">中/俄双语 (中文 / Русский)</option>
                <option value="EN">English Only</option>
                <option value="RU">Русский язык</option>
                <option value="ZH">纯中文版</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-slate-400 font-medium">贸易术语:</label>
              <select
                value={incoterm}
                onChange={(e) => setIncoterm(e.target.value as any)}
                className="bg-slate-900 text-slate-200 font-medium border border-slate-700 rounded-lg px-2 py-1 text-xs focus:outline-none cursor-pointer"
              >
                <option value="FOB Shanghai">FOB Shanghai / Ningbo</option>
                <option value="EXW Factory">EXW Factory Price (工厂价)</option>
                <option value="CIF Main Port">CIF Destination Port</option>
                <option value="DDP Line">DDP Door-to-Door (含税包邮)</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label className="text-slate-400 font-medium">报价有效期:</label>
              <input
                type="number"
                value={validityDays}
                onChange={(e) => setValidityDays(parseInt(e.target.value) || 30)}
                className="w-16 bg-slate-900 text-slate-200 font-bold text-center border border-slate-700 rounded-lg px-1.5 py-1 text-xs"
              />
              <span className="text-slate-500">天</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateTab('calculator')}
              className="text-amber-400 hover:underline flex items-center gap-1 text-xs font-semibold"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>跳转计算器</span>
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigateTab('pi')}
              className="text-amber-400 hover:underline flex items-center gap-1 text-xs font-semibold"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>转为 PI 形式发票合同</span>
            </button>
          </div>
        </div>

        {/* Product Sync Drawer */}
        {showProductSyncDrawer && setCartItems && (
          <div className="p-4 bg-slate-950 border border-amber-500/40 rounded-xl space-y-4 text-xs animate-fadeIn shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-white text-sm">🔄 商务报价单 (Quotation Sheet) 产品同步与更换</span>
              </div>
              <span className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-medium">
                改动实时作用于全站（发票、海报、算价器同步）
              </span>
            </div>

            <div className="space-y-2">
              {cartItems.length === 0 ? (
                <div className="text-slate-400 py-3 text-center">暂无选中产品，请添加。</div>
              ) : (
                cartItems.map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-amber-400 font-mono font-bold text-xs shrink-0">#{idx + 1}</span>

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
                      className="bg-slate-950 text-amber-300 font-bold border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none flex-1 cursor-pointer"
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
                        className="w-20 bg-slate-950 text-amber-300 font-bold text-right border border-slate-700 rounded px-2 py-1 text-xs"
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

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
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
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>添加产品项</span>
              </button>

              <button
                onClick={() => setShowProductSyncDrawer(false)}
                className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-amber-400 transition-all cursor-pointer"
              >
                完成同步并预览
              </button>
            </div>
          </div>
        )}

        {/* Supplier Info Modal */}
        {showSupplierModal && (
          <div className="p-4 bg-slate-950 border border-slate-700 rounded-xl space-y-3 text-xs animate-fadeIn">
            <h3 className="font-bold text-amber-400 text-sm border-b border-slate-800 pb-2">
              ✏️ 编辑报价方（卖方公司信息 & 专属联系人）
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">公司英文全称 (English Name)</label>
                <input
                  type="text"
                  value={supplier.companyName}
                  onChange={(e) => setSupplier({ ...supplier, companyName: e.target.value })}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">公司俄文名称 (Russian Name)</label>
                <input
                  type="text"
                  value={supplier.companyNameRU}
                  onChange={(e) => setSupplier({ ...supplier, companyNameRU: e.target.value })}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">业务经理姓名 (Salesperson)</label>
                <input
                  type="text"
                  value={supplier.salesperson}
                  onChange={(e) => setSupplier({ ...supplier, salesperson: e.target.value })}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">WhatsApp / Phone</label>
                <input
                  type="text"
                  value={supplier.whatsapp}
                  onChange={(e) => setSupplier({ ...supplier, whatsapp: e.target.value, contactPhone: e.target.value })}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">WeChat ID</label>
                <input
                  type="text"
                  value={supplier.wechatId}
                  onChange={(e) => setSupplier({ ...supplier, wechatId: e.target.value })}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Business Email</label>
                <input
                  type="text"
                  value={supplier.email}
                  onChange={(e) => setSupplier({ ...supplier, email: e.target.value })}
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded px-2.5 py-1.5"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowSupplierModal(false)}
                className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded hover:bg-amber-400"
              >
                保存设置
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modern High-Resolution Commercial Quotation Sheet Document (Ref Target for Print/PNG) */}
      <div className="max-w-4xl mx-auto">
        <div
          ref={sheetRef}
          className="bg-white text-slate-900 p-8 sm:p-12 shadow-2xl rounded-none sm:rounded-lg font-sans border border-slate-200 print:p-6 print:shadow-none print:border-none print:m-0"
        >
          {/* Top Header & Branding */}
          <div className="border-b-2 border-slate-900 pb-6 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              
              {/* Seller Logo & Name */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-amber-600 font-black tracking-wider text-xl uppercase">
                  <div className="w-8 h-8 bg-slate-900 text-amber-400 rounded flex items-center justify-center font-extrabold text-sm">
                    CT
                  </div>
                  <span>{supplier.companyName}</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {supplier.companyNameRU}
                </p>
                <p className="text-[11px] text-slate-500">
                  Industrial Zone, Yueqing, Zhejiang, China | Professional Carbide Tools Manufacturer
                </p>
              </div>

              {/* Quotation Document Stamp Title */}
              <div className="text-left sm:text-right space-y-1">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                  {getText('商务报价单', 'КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ', 'OFFICIAL QUOTATION')}
                </h1>
                <p className="text-xs font-mono font-bold text-amber-600">
                  REF: {quoNumber}
                </p>
                <p className="text-[11px] text-slate-500">
                  {getText('日期', 'Дата', 'Date')}: <span className="font-semibold text-slate-800">{quoDate}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Client & Offer Validity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200 mb-6 text-xs">
            {/* Left: Prepared For Client */}
            <div className="space-y-2 border-b sm:border-b-0 sm:border-r border-slate-200 pb-3 sm:pb-0 sm:pr-4">
              <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px] tracking-wide">
                <User className="w-3.5 h-3.5 text-amber-600" />
                <span>{getText('报价对象 (客户信息)', 'ПОКУПАТЕЛЬ / CLIENT', 'PREPARED FOR CLIENT')}</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customClientName}
                    onChange={(e) => setCustomClientName(e.target.value)}
                    className="font-bold text-sm text-slate-900 bg-amber-50/80 hover:bg-amber-100/80 px-2 py-0.5 border border-amber-300 rounded w-full focus:outline-none focus:ring-1 focus:ring-amber-500"
                    placeholder="Enter Client Company Name..."
                    title="点击可直接在线修改客户名称"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  {getText('买方公司或特定询价部门', 'Заказчик / Покупатель', 'Inquiry Company / Buying Department')}
                </p>
              </div>
            </div>

            {/* Right: Quotation Validity & Commercial Terms */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[10px] tracking-wide">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                <span>{getText('报价有效期与术语', 'УСЛОВИЯ ПРЕДЛОЖЕНИЯ', 'OFFER TERMS')}</span>
              </div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                <span className="text-slate-500">{getText('价格条款', 'Условия поставки', 'Incoterm')}:</span>
                <span className="font-bold text-slate-800">{incoterm}</span>

                <span className="text-slate-500">{getText('有效期限', 'Срок действия', 'Validity')}:</span>
                <span className="font-bold text-emerald-700">{validityDays} {getText('天', 'дней', 'Days')}</span>

                <span className="text-slate-500">{getText('报价币种', 'Валюта', 'Currency')}:</span>
                <span className="font-bold text-amber-700">{currency} (Rate: {exchangeRate})</span>
              </div>
            </div>
          </div>

          {/* Product Items Quotation Table */}
          <div className="mb-6 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-2.5 px-3 rounded-tl">#</th>
                  <th className="py-2.5 px-3">{getText('产品规格描述', 'Наименование и спецификация', 'Item Description')}</th>
                  <th className="py-2.5 px-3 text-center">{getText('包装', 'Упак.', 'Packaging')}</th>
                  <th className="py-2.5 px-3 text-right">{getText('订购数量', 'Кол-во', 'Qty (Pcs)')}</th>
                  <th className="py-2.5 px-3 text-right">{getText('梯度单价', 'Цена/шт', 'Unit Price')}</th>
                  <th className="py-2.5 px-3 text-right rounded-tr">{getText('金额小计', 'Сумма', 'Subtotal')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 border-b border-slate-300">
                {itemRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      {getText('暂无选购产品，请在上方控制栏添加产品', 'Список пуст', 'No product items included.')}
                    </td>
                  </tr>
                ) : (
                  itemRows.map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-3 px-3 font-mono text-slate-400 font-bold">{i + 1}</td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 text-xs">
                          {row.title}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-medium">
                            {row.type === 'set' ? '4-Flute Cross Head Set' : 'Solid Carbide Single Drill'}
                          </span>
                          <span>High-Speed Industrial Grade</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-medium text-slate-600">{row.packaging}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {row.qty.toLocaleString()} <span className="text-[10px] text-slate-400">pcs</span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-medium text-slate-700">
                        {formatPrice(row.unitUSD)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-extrabold text-slate-900 text-sm">
                        {formatPrice(row.subtotalUSD)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Quotation Total & Summary Highlights */}
          <div className="flex flex-col sm:flex-row items-stretch justify-between gap-6 bg-amber-50/60 p-5 rounded-lg border border-amber-200/80 mb-6">
            {/* Weight & Packaging Specs */}
            <div className="space-y-1 text-xs text-slate-600 border-b sm:border-b-0 sm:border-r border-amber-200/80 pb-3 sm:pb-0 sm:pr-6">
              <div className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                <Package className="w-4 h-4 text-amber-600" />
                <span>{getText('包装与预估箱规', 'Упаковка и вес', 'Packaging & Shipping Specs')}</span>
              </div>
              <p className="text-[11px] text-slate-600">
                • {getText('总只数', 'Всего штук', 'Total Quantity')}: <strong className="text-slate-900">{grandTotalQty.toLocaleString()} pcs</strong>
              </p>
              <p className="text-[11px] text-slate-600">
                • {getText('预估毛重', 'Примерный вес', 'Est. Gross Weight')}: <strong className="text-slate-900">≈ {estTotalWeightKg} kg</strong>
              </p>
              <p className="text-[11px] text-slate-500">
                • {getText('出货包装: 标准双卡/双色塑料盒外箱包装', 'Стандартная картонная упаковка', 'Export Master Carton Packaging')}
              </p>
            </div>

            {/* Total Price Grand Total */}
            <div className="text-left sm:text-right space-y-1">
              <p className="text-xs uppercase font-bold text-slate-500">
                {getText('报价总金额', 'ИТОГО К ОПЛАТЕ', 'TOTAL AMOUNT')} ({currency})
              </p>
              <p className="text-3xl font-black text-amber-600 font-mono tracking-tight">
                {formatPrice(grandTotalUSD)}
              </p>
              <p className="text-[10px] text-slate-500">
                {getText('根据梯阶订购量自动享受大宗批发特惠价', 'Цена сформирована с учётом оптовой скидки', 'Tiered wholesale price applied based on volume')}
              </p>
            </div>
          </div>

          {/* Standard Commercial Terms & Remarks */}
          <div className="border-t border-slate-200 pt-5 space-y-4 text-xs">
            <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{getText('商务条款与特别说明', 'УСЛОВИЯ И ПРИМЕЧАНИЯ', 'COMMERCIAL TERMS & NOTES')}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] text-slate-600">
              <div className="space-y-1.5 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold text-slate-800">
                  1. {getText('付款条件', 'Условия оплаты', 'Payment Terms')}:
                </p>
                <p>{paymentTerm}</p>
                
                <p className="font-bold text-slate-800 pt-1">
                  2. {getText('生产交期', 'Сроки производства', 'Production Lead Time')}:
                </p>
                <p>{leadTime}</p>
              </div>

              <div className="space-y-1.5 bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-bold text-slate-800">
                  3. {getText('质量保障', 'Гарантия качества', 'Quality Assurance')}:
                </p>
                <p>100% Factory QC tested for concrete, brick, tile, glass, & alloy steel drilling.</p>

                <p className="font-bold text-slate-800 pt-1">
                  4. {getText('备注与定制说明', 'Примечания', 'Remarks & Branding')}:
                </p>
                <p>{customRemarks}</p>
              </div>
            </div>

            {/* Signature & Stamp Section */}
            <div className="pt-6 flex flex-col sm:flex-row items-end justify-between gap-6 border-t border-slate-200 text-xs">
              
              {/* Salesperson Contact */}
              <div className="space-y-1">
                <p className="font-bold text-slate-900 text-xs">
                  {getText('卖方代表 / 联系人', 'МЕНЕДЖЕР ПО ПРОДАЖАМ', 'ISSUED BY SALES MANAGER')}
                </p>
                <p className="font-semibold text-amber-700">{supplier.salesperson}</p>
                <p className="text-slate-500 text-[11px]">WhatsApp/Phone: {supplier.whatsapp}</p>
                <p className="text-slate-500 text-[11px]">Email: {supplier.email} | WeChat: {supplier.wechatId}</p>
              </div>

              {/* Official Stamp Simulation */}
              <div className="relative border-2 border-dashed border-amber-600/40 rounded-lg p-3 w-56 text-center bg-amber-50/20">
                <div className="text-[10px] font-bold text-amber-800 uppercase tracking-widest">
                  ★ APPROVED QUOTATION ★
                </div>
                <div className="text-[11px] font-black text-slate-900 mt-1 uppercase">
                  {supplier.companyName}
                </div>
                <div className="text-[9px] text-amber-700 font-mono mt-0.5">
                  OFFICIAL COMMERCIAL SEAL
                </div>
              </div>
            </div>
          </div>

          {/* Footer print notice */}
          <div className="mt-8 pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400">
            This Official Commercial Quotation Sheet was generated by Carbide Drill Bits Commercial Studio.
          </div>
        </div>
      </div>
    </div>
  );
};
