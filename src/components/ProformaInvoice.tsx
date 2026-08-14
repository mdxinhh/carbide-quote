import React, { useState, useRef } from 'react';
import { Currency, Language, CartItem, SupplierInfo } from '../types';
import { SINGLE_PIECES_DATA, DRILL_BIT_SETS_DATA, DEFAULT_SUPPLIER, calculateUnitPrice } from '../data/quotationData';
import { Printer, Download, Copy, Check, Edit3, FileText, Globe, ArrowLeft, Languages, Truck, ShieldCheck, Sparkles, Anchor, Package, FileCheck, FileSpreadsheet, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas-pro';
import { toPng } from 'html-to-image';
import { exportElementToPDF } from '../utils/pdfExport';

interface ProformaInvoiceProps {
  currency: Currency;
  language: Language;
  exchangeRate: number;
  cartItems: CartItem[];
  setCartItems?: React.Dispatch<React.SetStateAction<CartItem[]>>;
  customClientName: string;
  onBackToCalculator: () => void;
}

export type PILanguageMode = 'EN_ZH' | 'EN_RU' | 'KAZ_RU' | 'EN';

export const ProformaInvoice: React.FC<ProformaInvoiceProps> = ({
  currency,
  language,
  exchangeRate,
  cartItems,
  setCartItems,
  customClientName,
  onBackToCalculator,
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  // Language Mode for PI: Defaulting to EN_ZH (Chine/English for Export Customs & Foreign Trade)
  const [piLangMode, setPiLangMode] = useState<PILanguageMode>('EN_ZH');

  // Editable PI meta info
  const [showProductSyncDrawer, setShowProductSyncDrawer] = useState(false);
  const [piNumber, setPiNumber] = useState(`PI-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-88`);
  const [piDate, setPiDate] = useState(new Date().toISOString().slice(0, 10));
  const [validityDays, setValidityDays] = useState(30);

  // Buyer Info
  const [buyerCompany, setBuyerCompany] = useState(customClientName || 'ALFA INDUSTRIAL DRILL CORP. (KAZAKHSTAN)');
  const [buyerAttention, setBuyerAttention] = useState('Mr. Alexey Smirnov / Nurlan Temirov');
  const [buyerAddress, setBuyerAddress] = useState('Technopark St. 12, Almaty, Kazakhstan (Қазақстан, Алматы)');
  const [buyerContact, setBuyerContact] = useState('+7 (727) 399-8877 / info@alfadrill.kz');

  // Terms & Customs Clearance Specs
  const [tradeTerm, setTradeTerm] = useState('FOB Khorgos / Shanghai Port');
  const [paymentTerm, setPaymentTerm] = useState('30% T/T Deposit, 70% T/T before shipment');
  const [leadTime, setLeadTime] = useState('10 - 15 business days');
  const [shippingFeeUSD, setShippingFeeUSD] = useState(0);

  // Customs Declaration Details (报关/清关专用)
  const [hsCode, setHsCode] = useState('8207.5090.00 (Carbide Drilling Tools)');
  const [countryOfOrigin, setCountryOfOrigin] = useState('China (P.R.C / 中国 / Қытай)');
  const [portOfLoading, setPortOfLoading] = useState('Shanghai Port / Khorgos Port (霍尔果斯)');
  const [portOfDestination, setPortOfDestination] = useState('Almaty, Kazakhstan (Алматы, Қазақстан)');
  const [grossWeight, setGrossWeight] = useState('68.5 KG');
  const [totalPackages, setTotalPackages] = useState('15 Cartons / 15 箱 / 15 Қорап');

  // Beneficiary Bank Details
  const [bankName, setBankName] = useState('BANK OF CHINA, HANGZHOU BRANCH');
  const [swiftCode, setSwiftCode] = useState('BKCHCNBJ300');
  const [accountNo, setAccountNo] = useState('3881 9022 8177 901');
  const [bankAddress, setBankAddress] = useState('No. 288 Yan East Road, Hangzhou, Zhejiang, China');
  const [beneficiaryName, setBeneficiaryName] = useState('HARDMETAL CARBIDE DRILL TOOLS CO., LTD.');
  const [beneficiaryAddress, setBeneficiaryAddress] = useState('No. 88 Industry Avenue, Changzhou, Jiangsu, China');

  // UI state
  const [docType, setDocType] = useState<'PI' | 'CUSTOMS_DECLARATION'>('PI');
  const [isEditing, setIsEditing] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [pdfStatus, setPdfStatus] = useState<string | null>(null);

  // Calculate items
  let subtotalUSD = 0;
  let totalQtyPcs = 0;

  const processedItems = cartItems.map((item, idx) => {
    let baseMOQ100USD = 0;
    let specZh = item.title;
    let specRu = item.title;
    let specKaz = item.title;

    if (item.type === 'single') {
      const s = SINGLE_PIECES_DATA.find((p) => p.id === item.itemId);
      if (s) {
        baseMOQ100USD = s.moq100PriceUSD;
        specZh = `硬质合金钻头 ${s.size}mm`;
        specRu = `Твердосплавное сверло ${s.size}мм`;
        specKaz = `Қатты қорытпа бұрғысы ${s.size}мм`;
      }
    } else {
      const st = DRILL_BIT_SETS_DATA.find((p) => p.id === item.itemId);
      if (st) {
        baseMOQ100USD = st.moq100PriceUSD;
        specZh = `钻头套装 ${st.spec} (${st.packaging})`;
        specRu = `Набор свёрл ${st.spec} (${st.packaging})`;
        specKaz = `Бұрғылар жинағы ${st.spec} (${st.packaging})`;
      }
    }

    const { unitPriceUSD } = calculateUnitPrice(baseMOQ100USD, item.qty);
    const amountUSD = unitPriceUSD * item.qty;
    subtotalUSD += amountUSD;
    totalQtyPcs += item.qty;

    return {
      ...item,
      itemNo: (idx + 1).toString().padStart(2, '0'),
      specZh,
      specRu,
      specKaz,
      unitPriceUSD,
      amountUSD,
    };
  });

  const grandTotalUSD = subtotalUSD + shippingFeeUSD;

  // Multi-lingual Number to Words helper
  const getAmountInWords = (amount: number, mode: PILanguageMode): string => {
    const dollars = Math.floor(amount);
    const cents = Math.round((amount - dollars) * 100);

    const unitsEN = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
    const tensEN = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];

    function convertChunkEN(num: number): string {
      if (num === 0) return '';
      if (num < 20) return unitsEN[num];
      if (num < 100) return tensEN[Math.floor(num / 10)] + (num % 10 !== 0 ? ' ' + unitsEN[num % 10] : '');
      return unitsEN[Math.floor(num / 100)] + ' HUNDRED' + (num % 100 !== 0 ? ' ' + convertChunkEN(num % 100) : '');
    }

    let enText = '';
    const thousands = Math.floor(dollars / 1000);
    const remainder = dollars % 1000;
    if (thousands > 0) enText += convertChunkEN(thousands) + ' THOUSAND ';
    if (remainder > 0) enText += convertChunkEN(remainder);
    enText = `SAY ${enText.trim()} US DOLLARS ${cents > 0 ? `AND ${cents}/100 CENTS` : 'ONLY'}`;

    if (mode === 'EN_ZH') {
      return `${enText} (整/美元)`;
    } else if (mode === 'EN_RU') {
      return `${enText} / ИТОГО В ДӨЛЛАРАХ США`;
    } else if (mode === 'KAZ_RU') {
      return `ЖИЫНЫ: ${dollars.toLocaleString()} АҚШ ДОЛЛАРЫ (САМАРҚАНД / ТӨЛЕМ)`;
    }
    return enText;
  };

  // Format price helper
  const formatPrice = (usdAmount: number) => {
    return `$${usdAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Print PI Handler
  const handlePrint = () => {
    window.print();
  };

  // Direct High-Resolution PDF Download Handler
  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    try {
      setIsCapturing(true);
      const prefix = docType === 'CUSTOMS_DECLARATION' ? 'CUSTOMS_DECLARATION' : 'PROFORMA_INVOICE';
      const safeCompany = buyerCompany.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, '_');
      const fileName = `${prefix}_${piNumber}_${safeCompany}.pdf`;

      await exportElementToPDF(printRef.current, fileName, {
        onProgress: (status) => setPdfStatus(status),
      });
    } catch (err) {
      console.error('Failed to export PDF:', err);
      alert('PDF 导出遭遇浏览器限制，您亦可点击“🖨️ 打印 / 存为 PDF”按钮进行另存为。');
    } finally {
      setIsCapturing(false);
      setPdfStatus(null);
    }
  };

  // Download Image Handler
  const handleDownloadPNG = async () => {
    if (!printRef.current) return;
    try {
      setIsCapturing(true);
      let dataUrl = '';
      try {
        const canvas = await html2canvas(printRef.current, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
        });
        dataUrl = canvas.toDataURL('image/png');
      } catch (err) {
        dataUrl = await toPng(printRef.current, {
          quality: 0.95,
          pixelRatio: 2,
          cacheBust: true,
          backgroundColor: '#ffffff',
        });
      }

      const link = document.createElement('a');
      link.download = `${piNumber}_Proforma_Invoice.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export PI image:', err);
      alert('导出图片失败，请使用一键打印存为PDF。');
    } finally {
      setIsCapturing(false);
    }
  };

  // Copy PI summary text for chat
  const handleCopyPIText = () => {
    let txt = `====================================\n`;
    txt += `PROFORMA INVOICE / 形式发票 / ШОТ-ФАКТУРА\n`;
    txt += `PI No.: ${piNumber}\n`;
    txt += `Date: ${piDate}\n`;
    txt += `HS Code (海关编码): ${hsCode}\n`;
    txt += `Seller / Exporter: ${beneficiaryName}\n`;
    txt += `Buyer / Consignee: ${buyerCompany} (Attn: ${buyerAttention})\n`;
    txt += `Origin / 原产国: ${countryOfOrigin}\n`;
    txt += `Port of Loading: ${portOfLoading}\n`;
    txt += `Port of Destination: ${portOfDestination}\n`;
    txt += `Trade Term: ${tradeTerm} | Payment Term: ${paymentTerm}\n`;
    txt += `====================================\n`;
    txt += `ORDER ITEMS / 订货清单:\n`;
    processedItems.forEach((item, i) => {
      txt += `${i + 1}. ${item.title} (${item.specZh} / ${item.specRu}) | ${item.qty} pcs @ ${formatPrice(item.unitPriceUSD)} = ${formatPrice(item.amountUSD)}\n`;
    });
    txt += `------------------------------------\n`;
    txt += `TOTAL QTY: ${totalQtyPcs.toLocaleString()} pcs | GROSS WEIGHT: ${grossWeight}\n`;
    txt += `GRAND TOTAL: ${formatPrice(grandTotalUSD)} USD\n`;
    txt += `AMOUNT IN WORDS: ${getAmountInWords(grandTotalUSD, piLangMode)}\n`;
    txt += `====================================\n`;
    txt += `BANK DETAILS FOR WIRE TRANSFER (T/T 电汇账户):\n`;
    txt += `Beneficiary: ${beneficiaryName}\n`;
    txt += `Bank Name: ${bankName}\n`;
    txt += `SWIFT Code: ${swiftCode}\n`;
    txt += `Account No.: ${accountNo}\n`;
    txt += `====================================`;

    navigator.clipboard.writeText(txt);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Top Controls Bar (Hidden in Print) */}
      <div className="print:hidden bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToCalculator}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回算价列表</span>
            </button>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <span>形式发票 (PI) & 出口报关单 (Customs Declaration)</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-mono">
                  含海关报关+多国语言
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                支持一键无损导出 PDF、高清图片及直接打印，支持海关报关单与形式发票自由切换。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Document Type Switcher Tabs */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 mr-2">
              <button
                onClick={() => setDocType('PI')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  docType === 'PI'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>📄 PI 形式发票合同</span>
              </button>

              <button
                onClick={() => setDocType('CUSTOMS_DECLARATION')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  docType === 'CUSTOMS_DECLARATION'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>🛃 出口报关单 / 清关清单</span>
              </button>
            </div>

            {setCartItems && (
              <button
                onClick={() => setShowProductSyncDrawer(!showProductSyncDrawer)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                  showProductSyncDrawer
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-800 text-amber-300 border-amber-500/30 hover:bg-slate-700'
                }`}
              >
                <Package className="w-4 h-4 text-amber-400" />
                <span>🔄 切换/更换产品 ({cartItems.length}项)</span>
              </button>
            )}

            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                isEditing
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>{isEditing ? '收起编辑' : '✏️ 编辑参数'}</span>
            </button>

            <button
              onClick={handleCopyPIText}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              {copiedSuccess ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
              <span>{copiedSuccess ? '已复制!' : '复制摘要'}</span>
            </button>

            <button
              onClick={handleDownloadPNG}
              disabled={isCapturing}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 text-amber-400" />
              <span>{isCapturing && !pdfStatus ? '处理中...' : '高清 PNG'}</span>
            </button>

            {/* Direct High Quality PDF Export Button */}
            <button
              onClick={handleDownloadPDF}
              disabled={isCapturing}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {isCapturing && pdfStatus ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
              ) : (
                <FileCheck className="w-4 h-4" />
              )}
              <span>{pdfStatus || '📄 导出 PDF 文件'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-slate-400" />
              <span>🖨️ 打印/存为PDF</span>
            </button>
          </div>
        </div>

        {/* Product Synchronization Drawer in PI */}
        {showProductSyncDrawer && setCartItems && (
          <div className="mt-4 p-4 bg-slate-900 border border-amber-500/40 rounded-xl space-y-4 text-xs animate-fadeIn shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-white text-sm">🔄 形式发票 (PI) 产品清单同步与切换面板</span>
              </div>
              <span className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-medium">
                此处修改将同步影响报价计算器、手机海报与合同全流程
              </span>
            </div>

            <div className="space-y-2">
              {cartItems.length === 0 ? (
                <div className="text-slate-400 py-3 text-center">
                  目前PI暂无具体产品项，请选择规格添加或载入常用预设。
                </div>
              ) : (
                cartItems.map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/80">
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
                      className="bg-slate-950 text-amber-300 font-bold border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 flex-1 cursor-pointer"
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
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-950 rounded ml-1"
                        title="移除此项"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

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
                  ➕ 添加产品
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
                  ⚡ 一键同步爆款套件
                </button>
              </div>

              <button
                onClick={() => setShowProductSyncDrawer(false)}
                className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-amber-400 transition-all cursor-pointer"
              >
                完成同步并收起
              </button>
            </div>
          </div>
        )}

        {/* Language Version Switcher for PI */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300 font-semibold">
            <Languages className="w-4 h-4 text-amber-400" />
            <span>一键切换单据语言 (PI Translation & Language Mode):</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPiLangMode('EN_ZH')}
              className={`px-3 py-1.5 rounded-lg font-medium border text-xs transition-all cursor-pointer ${
                piLangMode === 'EN_ZH'
                  ? 'bg-amber-500 text-slate-950 font-black border-amber-400 shadow-md'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              🇨🇳🇬🇧 中英双语对照版 (出口报关推荐)
            </button>
            <button
              onClick={() => setPiLangMode('EN_RU')}
              className={`px-3 py-1.5 rounded-lg font-medium border text-xs transition-all cursor-pointer ${
                piLangMode === 'EN_RU'
                  ? 'bg-amber-500 text-slate-950 font-black border-amber-400 shadow-md'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              🇷🇺🇬🇧 中俄/俄英双语版 (哈萨克/中亚/俄罗斯)
            </button>
            <button
              onClick={() => setPiLangMode('KAZ_RU')}
              className={`px-3 py-1.5 rounded-lg font-medium border text-xs transition-all cursor-pointer ${
                piLangMode === 'KAZ_RU'
                  ? 'bg-amber-500 text-slate-950 font-black border-amber-400 shadow-md'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              🇰🇿🇷🇺 哈萨克语+俄语本国版 (Kazakh Local)
            </button>
            <button
              onClick={() => setPiLangMode('EN')}
              className={`px-3 py-1.5 rounded-lg font-medium border text-xs transition-all cursor-pointer ${
                piLangMode === 'EN'
                  ? 'bg-amber-500 text-slate-950 font-black border-amber-400 shadow-md'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              🌐 Standard English
            </button>
          </div>
        </div>
      </div>

      {/* Edit Panel (Hidden in Print) */}
      {isEditing && (
        <div className="print:hidden bg-slate-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-xl space-y-4 animate-fadeIn">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <Edit3 className="w-4 h-4" />
            <span>自定义买家、报关清关参数与打款银行 (PI Customization)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            {/* Document Info */}
            <div className="space-y-2 bg-slate-800/50 p-3 rounded-xl border border-slate-700/60">
              <span className="font-bold text-white block">📄 发票单号与运费</span>
              <div>
                <label className="text-slate-400 block mb-1">PI 单号 (PI No.):</label>
                <input
                  type="text"
                  value={piNumber}
                  onChange={(e) => setPiNumber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">开具日期 (Date):</label>
                <input
                  type="date"
                  value={piDate}
                  onChange={(e) => setPiDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">预估国际运费 USD (Freight):</label>
                <input
                  type="number"
                  value={shippingFeeUSD}
                  onChange={(e) => setShippingFeeUSD(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-amber-300 font-bold"
                />
              </div>
            </div>

            {/* Buyer Info */}
            <div className="space-y-2 bg-slate-800/50 p-3 rounded-xl border border-slate-700/60">
              <span className="font-bold text-white block">👤 买家信息 (Buyer / Consignee)</span>
              <div>
                <label className="text-slate-400 block mb-1">买家公司 (Company):</label>
                <input
                  type="text"
                  value={buyerCompany}
                  onChange={(e) => setBuyerCompany(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">联系人 (Attn):</label>
                <input
                  type="text"
                  value={buyerAttention}
                  onChange={(e) => setBuyerAttention(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">地址与国家 (Address):</label>
                <input
                  type="text"
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                />
              </div>
            </div>

            {/* Customs & Shipping Specs */}
            <div className="space-y-2 bg-slate-800/50 p-3 rounded-xl border border-slate-700/60">
              <span className="font-bold text-white block">🛃 海关报关与物流清关参数</span>
              <div>
                <label className="text-slate-400 block mb-1">HS Code (海关编码):</label>
                <input
                  type="text"
                  value={hsCode}
                  onChange={(e) => setHsCode(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">起运港与目的口岸 (Ports):</label>
                <input
                  type="text"
                  value={portOfLoading}
                  onChange={(e) => setPortOfLoading(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white mb-1"
                />
                <input
                  type="text"
                  value={portOfDestination}
                  onChange={(e) => setPortOfDestination(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">预估毛重/包件数 (G.W. / Pkgs):</label>
                <input
                  type="text"
                  value={grossWeight}
                  onChange={(e) => setGrossWeight(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                />
              </div>
            </div>

            {/* Bank Details */}
            <div className="space-y-2 bg-slate-800/50 p-3 rounded-xl border border-slate-700/60">
              <span className="font-bold text-white block">🏦 卖家汇款银行账户</span>
              <div>
                <label className="text-slate-400 block mb-1">开户银行 (Bank Name):</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">SWIFT Code:</label>
                <input
                  type="text"
                  value={swiftCode}
                  onChange={(e) => setSwiftCode(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">银行账号 (Account No.):</label>
                <input
                  type="text"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-amber-300 font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Printable PI Document Sheet */}
      <div className="flex justify-center">
        <div
          ref={printRef}
          className="w-full max-w-4xl bg-white text-slate-900 p-8 sm:p-12 shadow-2xl rounded-xl border border-slate-200 font-sans leading-relaxed print:shadow-none print:border-none print:p-0 print:max-w-none print:w-full"
          id="proforma-invoice-print-sheet"
        >
          
          {docType === 'CUSTOMS_DECLARATION' ? (
            /* Customs Declaration Sheet View */
            <div className="space-y-6">
              <div className="border-b-2 border-slate-900 pb-4 text-center">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
                  CHINA CUSTOMS EXPORT DECLARATION & PACKING SPECIFICATION SHEET
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-wider uppercase">
                  中华人民共和国海关出口货物报关清册
                </h1>
                <p className="text-xs font-mono text-slate-600 mt-1">
                  备案单号: 3303960088 | 海关关区: {portOfLoading} | 出口贸易方式: 一般贸易 (0110)
                </p>
              </div>

              {/* Meta Parameters Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border border-slate-300 bg-slate-50 p-3.5 rounded-lg">
                <div>
                  <span className="text-slate-500 block text-[10px]">预录入单号 / CUST NO.:</span>
                  <strong className="font-mono text-slate-900">CUST-{piNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">关联 PI 发票合同:</span>
                  <strong className="font-mono text-slate-900">{piNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">出口口岸与起运关区:</span>
                  <strong className="text-slate-900">{portOfLoading}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">申报出口日期:</span>
                  <strong className="text-slate-900">{piDate}</strong>
                </div>

                <div className="col-span-2">
                  <span className="text-slate-500 block text-[10px]">境内发货人 (EXPORTER):</span>
                  <strong className="text-slate-900">{beneficiaryName}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block text-[10px]">境外收货人 (CONSIGNEE):</span>
                  <strong className="text-slate-900">{buyerCompany}</strong>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px]">成交方式 (INCOTERMS):</span>
                  <strong className="text-slate-900">{tradeTerm}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">运抵国及指运港:</span>
                  <strong className="text-slate-900">{portOfDestination}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">原产国/地区 (ORIGIN):</span>
                  <strong className="text-slate-900">{countryOfOrigin}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">结汇币制 (CURRENCY):</span>
                  <strong className="text-slate-900 font-mono">USD (美元)</strong>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px]">件数与包装种类:</span>
                  <strong className="text-slate-900">{totalPackages}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">申报总毛重 (G.W.):</span>
                  <strong className="text-slate-900">{grossWeight}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">预估总净重 (N.W.):</span>
                  <strong className="text-slate-900">≈ {(parseFloat(grossWeight) * 0.88).toFixed(1)} KG</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">海关 HS 编码:</span>
                  <strong className="font-mono text-amber-900 bg-amber-100 px-1 rounded">{hsCode.split(' ')[0]}</strong>
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold text-[11px] uppercase">
                      <th className="py-2.5 px-2 text-center border border-slate-900 w-10">项号</th>
                      <th className="py-2.5 px-2 text-center border border-slate-900 w-32">HS 商品编码</th>
                      <th className="py-2.5 px-2 text-left border border-slate-900">申报商品名称及规格型号</th>
                      <th className="py-2.5 px-2 text-center border border-slate-900 w-24">数量及单位</th>
                      <th className="py-2.5 px-2 text-right border border-slate-900 w-24">申报单价</th>
                      <th className="py-2.5 px-2 text-right border border-slate-900 w-28">申报总价 (USD)</th>
                      <th className="py-2.5 px-2 text-center border border-slate-900 w-20">原产国</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedItems.map((item, i) => (
                      <tr key={i} className="border-b border-slate-300 hover:bg-slate-50">
                        <td className="py-2.5 px-2 text-center font-mono text-slate-500 border border-slate-300">{i + 1}</td>
                        <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-900 border border-slate-300">{hsCode.split(' ')[0]}</td>
                        <td className="py-2.5 px-2 border border-slate-300">
                          <div className="font-bold text-slate-900">{item.title}</div>
                          <div className="text-[10px] text-slate-500">{item.specZh}</div>
                        </td>
                        <td className="py-2.5 px-2 text-center font-bold text-slate-900 border border-slate-300">{item.qty.toLocaleString()} 只</td>
                        <td className="py-2.5 px-2 text-right font-mono text-slate-800 border border-slate-300">{formatPrice(item.unitPriceUSD)}</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900 border border-slate-300">{formatPrice(item.amountUSD)}</td>
                        <td className="py-2.5 px-2 text-center text-slate-700 border border-slate-300">中国 China</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Total Summary Row */}
              <div className="flex justify-between items-center bg-slate-100 p-3.5 border border-slate-300 rounded-lg font-bold text-xs">
                <span>报关商品项数: {processedItems.length} 项 | 申报出口总数量: {totalQtyPcs.toLocaleString()} 只</span>
                <span className="text-amber-800 text-sm font-mono font-black">海关申报总金额: {formatPrice(grandTotalUSD)} USD</span>
              </div>

              {/* Declaration Statement & Seals */}
              <div className="pt-6 border-t border-slate-300 grid grid-cols-2 gap-8 text-xs">
                <div className="space-y-3">
                  <p className="font-bold text-slate-900 uppercase">报关申报单位法律声明:</p>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    本申报单位承诺上述海关商品编号、出口商品规格型号、出货数量、包装件数及外贸申报价格完全真实无误，符合《中华人民共和国海关法》与进出口海关监管要求。
                  </p>
                  <div className="pt-4">
                    <p className="text-[11px] text-slate-700 font-semibold">报关负责人 / 业务代表签字: ____________________</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">Date: {piDate}</p>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-32 h-32 border-2 border-red-600/80 rounded-full flex flex-col items-center justify-center text-red-600 font-bold text-[10px] text-center transform -rotate-6">
                    <div className="border border-red-600/60 rounded-full p-2.5">
                      <div>中国出口报关专用章</div>
                      <div className="text-xs my-0.5">★</div>
                      <div className="text-[8px] tracking-tight">CUSTOMS CLEARANCE SEAL</div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono">海关报关专用章印</p>
                </div>
              </div>
            </div>
          ) : (
            /* PI 合同 Standard View */
            <>
              {/* Document Header */}
              <div className="border-b-2 border-slate-900 pb-6 mb-6 flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <div className="text-xs font-black tracking-widest text-slate-500 uppercase mb-1">
                {piLangMode === 'EN_ZH' && 'EXPORTER & MANUFACTURER / 出口商与生产商'}
                {piLangMode === 'EN_RU' && 'EXPORTER & MANUFACTURER / ЭКСПОРТЁР И ИЗГОТОВИТЕЛЬ'}
                {piLangMode === 'KAZ_RU' && 'ЭКСПОРТТАУШЫ ЖӘНЕ ӨНДІРУШІ / ЭКСПОРТЁР И ИЗГОТОВИТЕЛЬ'}
                {piLangMode === 'EN' && 'EXPORTER & MANUFACTURER'}
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight uppercase">
                {beneficiaryName}
              </h1>
              <p className="text-xs text-slate-600 mt-1 max-w-md">
                {beneficiaryAddress}
              </p>
              <div className="text-xs text-slate-600 mt-1 space-x-3">
                <span>Tel/WhatsApp: +86 138-8888-9999</span>
                <span>Email: sales@carbidedrill.com</span>
              </div>
            </div>

            <div className="text-right sm:text-right w-full sm:w-auto">
              <div className="inline-block bg-slate-900 text-white font-black text-base px-4 py-1.5 uppercase tracking-wider rounded">
                {piLangMode === 'EN_ZH' && 'PROFORMA INVOICE / 形式发票'}
                {piLangMode === 'EN_RU' && 'PROFORMA INVOICE / ПРОФОРМА-ИНВОЙС'}
                {piLangMode === 'KAZ_RU' && 'ПРОФОРМА ШОТ-ФАКТУРАСЫ / ШОТ'}
                {piLangMode === 'EN' && 'PROFORMA INVOICE'}
              </div>
              <div className="text-xs text-slate-600 mt-2 font-mono">
                <div><strong className="text-slate-900">PI NO.:</strong> {piNumber}</div>
                <div><strong className="text-slate-900">DATE:</strong> {piDate}</div>
                <div><strong className="text-slate-900">VALIDITY:</strong> {validityDays} Days</div>
              </div>
            </div>
          </div>

          {/* Parties & Trade Terms Info Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6 text-xs">
            
            {/* Buyer Box */}
            <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/50">
              <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2 uppercase tracking-wide text-[11px] text-slate-500 flex justify-between">
                <span>
                  {piLangMode === 'EN_ZH' && 'BUYER / CONSIGNEE (买家与收货人)'}
                  {piLangMode === 'EN_RU' && 'BUYER / CONSIGNEE (ПОКУПАТЕЛЬ И ГРУЗОПОЛУЧАТЕЛЬ)'}
                  {piLangMode === 'KAZ_RU' && 'САТЫП АЛУШЫ (ПОКУПАТЕЛЬ / ТАПСЫРЫС БЕРУШІ)'}
                  {piLangMode === 'EN' && 'BUYER / CONSIGNEE'}
                </span>
              </div>
              <div className="font-extrabold text-slate-900 text-sm mb-1">{buyerCompany}</div>
              <div className="text-slate-700"><strong>Attn (联系人/Алушы):</strong> {buyerAttention}</div>
              <div className="text-slate-700"><strong>Address (地址/Мекенжай):</strong> {buyerAddress}</div>
              <div className="text-slate-700"><strong>Contact (电话/Байланыс):</strong> {buyerContact}</div>
            </div>

            {/* Terms & Customs Specs Box */}
            <div className="border border-slate-300 rounded-lg p-4 bg-slate-50/50 space-y-1">
              <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2 uppercase tracking-wide text-[11px] text-slate-500">
                {piLangMode === 'EN_ZH' && 'COMMERCIAL & CUSTOMS TERMS (贸易条款与海关申报)'}
                {piLangMode === 'EN_RU' && 'COMMERCIAL & CUSTOMS TERMS (УСЛОВИЯ И ТАМОЖНЯ)'}
                {piLangMode === 'KAZ_RU' && 'САУДА ВӘ КЕДЕНДІК ШАРТТАР (ТАМОЖЕННЫЕ ДАННЫЕ)'}
                {piLangMode === 'EN' && 'COMMERCIAL & SHIPPING TERMS'}
              </div>
              <div className="text-slate-700"><strong>Price Term (成交条款):</strong> {tradeTerm}</div>
              <div className="text-slate-700"><strong>Payment Term (付款条件):</strong> {paymentTerm}</div>
              <div className="text-slate-700"><strong>HS Code (海关编码):</strong> <span className="font-mono font-bold text-slate-900">{hsCode}</span></div>
              <div className="text-slate-700"><strong>Country of Origin (原产国):</strong> {countryOfOrigin}</div>
              <div className="text-slate-700"><strong>Loading & Destination (口岸):</strong> {portOfLoading} → {portOfDestination}</div>
              <div className="text-slate-700"><strong>G.W. & Packages (毛重件数):</strong> {grossWeight} / {totalPackages}</div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="mb-6 overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white font-bold text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3 text-center w-12 border border-slate-900">NO.</th>
                  <th className="py-2.5 px-3 text-left border border-slate-900">
                    {piLangMode === 'EN_ZH' && 'DESCRIPTION & SPECIFICATION (品名规格双语描述)'}
                    {piLangMode === 'EN_RU' && 'DESCRIPTION & SPECIFICATION (ОПИСАНИЕ И СПЕЦИФИКАЦИЯ)'}
                    {piLangMode === 'KAZ_RU' && 'ТАУАРДЫҢ АТАУЫ МЕН СИПАТТАМАСЫ (СПЕЦИФИКАЦИЯ)'}
                    {piLangMode === 'EN' && 'DESCRIPTION & SPECIFICATION'}
                  </th>
                  <th className="py-2.5 px-3 text-center w-24 border border-slate-900">PACKAGING</th>
                  <th className="py-2.5 px-3 text-right w-24 border border-slate-900">QTY (PCS)</th>
                  <th className="py-2.5 px-3 text-right w-28 border border-slate-900">UNIT PRICE</th>
                  <th className="py-2.5 px-3 text-right w-32 border border-slate-900">AMOUNT (USD)</th>
                </tr>
              </thead>
              <tbody>
                {processedItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 border border-slate-200">
                      尚未添加商品到清单，请在「完整规格价目」或「算价算折扣」页面添加产品。
                    </td>
                  </tr>
                ) : (
                  processedItems.map((item) => (
                    <tr key={item.itemNo} className="border-b border-slate-200 hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-center text-slate-500 font-mono border-x border-slate-200">{item.itemNo}</td>
                      <td className="py-2.5 px-3 border-x border-slate-200">
                        <div className="font-bold text-slate-900">{item.title}</div>
                        <div className="text-[11px] text-slate-500 font-normal">
                          {piLangMode === 'EN_ZH' && `${item.specZh}`}
                          {piLangMode === 'EN_RU' && `${item.specRu}`}
                          {piLangMode === 'KAZ_RU' && `${item.specKaz} (${item.specRu})`}
                          {piLangMode === 'EN' && `Specification: ${item.title}`}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-600 border-x border-slate-200">{item.packaging}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-800 border-x border-slate-200">
                        {item.qty.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700 border-x border-slate-200 font-mono">
                        {formatPrice(item.unitPriceUSD)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-slate-900 border-x border-slate-200 font-mono">
                        {formatPrice(item.amountUSD)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Amount Totals & Words */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-xs">
            
            {/* Left: Amount in Words */}
            <div className="p-4 border border-slate-300 bg-slate-50/80 rounded-lg space-y-2">
              <div className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                {piLangMode === 'EN_ZH' && 'TOTAL AMOUNT IN WORDS (总金额大写):'}
                {piLangMode === 'EN_RU' && 'TOTAL AMOUNT IN WORDS (СУММА ПРОПИСЬЮ):'}
                {piLangMode === 'KAZ_RU' && 'ЖАЛПЫ СОМАСЫ ЖАЗУМЕН (СУММА ПРОПИСЬЮ):'}
                {piLangMode === 'EN' && 'TOTAL AMOUNT IN WORDS:'}
              </div>
              <div className="font-black text-slate-900 text-xs italic uppercase leading-relaxed">
                {getAmountInWords(grandTotalUSD, piLangMode)}
              </div>
            </div>

            {/* Right: Subtotal Table */}
            <div className="space-y-1.5 text-xs text-slate-700 pr-2">
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="font-medium">Total Quantity (总数量/Саны):</span>
                <span className="font-bold text-slate-900">{totalQtyPcs.toLocaleString()} PCS</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="font-medium">Subtotal Amount (小计):</span>
                <span className="font-bold text-slate-900 font-mono">{formatPrice(subtotalUSD)}</span>
              </div>
              {shippingFeeUSD > 0 && (
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="font-medium">Estimated Freight (运费/Жеткізу):</span>
                  <span className="font-bold text-slate-900 font-mono">{formatPrice(shippingFeeUSD)}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b-2 border-slate-900 text-sm font-black text-slate-900">
                <span>TOTAL AMOUNT (USD):</span>
                <span className="text-amber-700 font-mono text-base">{formatPrice(grandTotalUSD)}</span>
              </div>
            </div>
          </div>

          {/* Beneficiary Bank Account Info */}
          <div className="border-2 border-slate-900 rounded-lg p-5 mb-6 bg-slate-50 text-xs space-y-2">
            <div className="font-black text-slate-900 uppercase text-xs tracking-wider border-b border-slate-300 pb-1.5 mb-2 flex items-center justify-between">
              <span>
                {piLangMode === 'EN_ZH' && 'BENEFICIARY BANK DETAILS FOR T/T WIRE TRANSFER (官方电汇打款账户)'}
                {piLangMode === 'EN_RU' && 'BENEFICIARY BANK DETAILS (БАНКОВСКИЕ РЕКВИЗИТЫ ДЛЯ ОПЛАТЫ T/T)'}
                {piLangMode === 'KAZ_RU' && 'БАНК РЕКВИЗИТТЕРІ (ТӨЛЕМ ЖАСАУҒА АРНАЛҒАН БАНК ДЕРЕКТЕМЕЛЕРІ)'}
                {piLangMode === 'EN' && 'BENEFICIARY BANK DETAILS FOR WIRE TRANSFER (T/T)'}
              </span>
              <span className="text-[10px] text-slate-500 font-normal">STRICTLY USE USD ACCOUNT</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-slate-800">
              <div><strong>Beneficiary Name (收款人姓名):</strong> {beneficiaryName}</div>
              <div><strong>Account Number (银行账号):</strong> <span className="font-mono font-bold text-slate-950 underline">{accountNo}</span></div>
              <div><strong>Bank Name (开户行名称):</strong> {bankName}</div>
              <div><strong>SWIFT Code (银行代码):</strong> <span className="font-mono font-bold text-slate-950">{swiftCode}</span></div>
              <div className="sm:col-span-2"><strong>Bank Address (开户行地址):</strong> {bankAddress}</div>
            </div>
          </div>

          {/* Customer Friendly Multi-lingual Notice & Customs Helper */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-900 space-y-1 mb-8">
            <div className="font-bold flex items-center gap-1.5 text-amber-950">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>
                {piLangMode === 'EN_ZH' && '报关与国外清关提示 (Customs & Bank Transfer Notice):'}
                {piLangMode === 'EN_RU' && 'Официальное уведомление для таможни и банка:'}
                {piLangMode === 'KAZ_RU' && 'Кедендік декларация мен банктік төлем ескертпесі:'}
                {piLangMode === 'EN' && 'Bank Transfer & Customs Clearance Notice:'}
              </span>
            </div>
            <p className="leading-normal">
              • <strong>China Export Customs / 中国海关:</strong> HS Code 8207.5090.00 | Standard bilingual document for China Customs export declaration.
            </p>
            <p className="leading-normal">
              • <strong>Kazakhstan & CIS Bank Transfer / Қазақстан банктеріне:</strong> This Proforma Invoice can be directly presented to local banks (e.g. Halyk Bank, ForteBank, Kaspi Bank) for TT payment and customs declaration at Khorgos / Almaty.
            </p>
          </div>

          {/* Signatures & Stamp Seals Box */}
          <div className="grid grid-cols-2 gap-8 pt-4 border-t border-slate-300 text-xs">
            {/* Seller Signature & Chop */}
            <div className="space-y-12">
              <div>
                <div className="font-bold text-slate-900 uppercase">
                  {piLangMode === 'EN_ZH' && 'ISSUED BY SELLER (盖章生效):'}
                  {piLangMode === 'EN_RU' && 'ISSUED BY SELLER (ПЕЧАТЬ И ПОДПИСЬ):'}
                  {piLangMode === 'KAZ_RU' && 'САТУШЫ ҚОЛЫ ЖӘНЕ МӨРІ (ПЕЧАТЬ):'}
                  {piLangMode === 'EN' && 'ISSUED BY SELLER:'}
                </div>
                <div className="text-slate-600 font-semibold">{beneficiaryName}</div>
              </div>
              <div className="relative">
                {/* Official Seal Graphic */}
                <div className="w-24 h-24 border-2 border-red-600/70 rounded-full flex flex-col items-center justify-center text-red-600/80 font-bold text-[9px] text-center transform -rotate-12 absolute -top-10 left-8 pointer-events-none opacity-85">
                  <div className="border border-red-600/50 rounded-full p-2.5">
                    <div>HARDMETAL DRILL</div>
                    <div className="text-[11px]">★</div>
                    <div className="text-[7px]">CONTRACT SEAL</div>
                  </div>
                </div>
                <div className="border-b border-slate-400 w-48"></div>
                <div className="text-[10px] text-slate-500 mt-1">Authorized Representative Signature</div>
              </div>
            </div>

            {/* Buyer Acceptance */}
            <div className="space-y-12">
              <div>
                <div className="font-bold text-slate-900 uppercase">
                  {piLangMode === 'EN_ZH' && 'ACCEPTED BY BUYER (买家签字确认):'}
                  {piLangMode === 'EN_RU' && 'ACCEPTED BY BUYER (ПОДПИСЬ ПОКУПАТЕЛЯ):'}
                  {piLangMode === 'KAZ_RU' && 'САТЫП АЛУШЫ ҚОЛЫ (ПОДПИСЬ):'}
                  {piLangMode === 'EN' && 'ACCEPTED BY BUYER:'}
                </div>
                <div className="text-slate-600 font-semibold">{buyerCompany}</div>
              </div>
              <div>
                <div className="border-b border-slate-400 w-48"></div>
                <div className="text-[10px] text-slate-500 mt-1">Authorized Signature & Date</div>
              </div>
            </div>
          </div>
          </>
          )}

        </div>
      </div>

    </div>
  );
};
