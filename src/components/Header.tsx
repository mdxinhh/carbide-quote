import React from 'react';
import { Currency, Language } from '../types';
import { Sparkles, Image as ImageIcon, Calculator, BarChart3, PackageCheck, DollarSign, Globe, Settings2, FileText, FileCheck } from 'lucide-react';

interface HeaderProps {
  activeTab: 'poster' | 'calculator' | 'charts' | 'catalog' | 'pi' | 'quotation';
  setActiveTab: (tab: 'poster' | 'calculator' | 'charts' | 'catalog' | 'pi' | 'quotation') => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  exchangeRates: Record<string, number>;
  setExchangeRates: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  cartCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currency,
  setCurrency,
  language,
  setLanguage,
  exchangeRates,
  setExchangeRates,
  cartCount = 0,
}) => {
  const [showRatesModal, setShowRatesModal] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3 gap-3">
          
          {/* Logo & Product Title */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg shadow-amber-500/20 text-slate-950 font-bold">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  Carbide Drill Bits Commercial Studio
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/20">
                  bilingual / 双语报价
                </span>
              </div>
              <p className="text-xs text-slate-400">
                多功能硬质合金钻头 · Универсальные твердосплавные свёрла · Tiered Quotation
              </p>
            </div>
          </div>

          {/* Currency & Language Control Bar */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Language Picker */}
            <div className="flex items-center bg-slate-800/80 rounded-lg p-1 border border-slate-700">
              <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent text-slate-200 text-xs font-medium focus:outline-none pr-1 cursor-pointer"
              >
                <option value="ZH_RU" className="bg-slate-900">中/俄 (ZH/RU)</option>
                <option value="ZH" className="bg-slate-900">中文 (Chinese)</option>
                <option value="RU" className="bg-slate-900">Русский (Russian)</option>
                <option value="EN" className="bg-slate-900">English</option>
                <option value="ZH_EN" className="bg-slate-900">中/英 (ZH/EN)</option>
                <option value="RU_EN" className="bg-slate-900">RU/EN</option>
              </select>
            </div>

            {/* Currency Picker */}
            <div className="flex items-center bg-slate-800/80 rounded-lg p-1 border border-slate-700">
              <DollarSign className="w-3.5 h-3.5 text-amber-400 ml-1.5 mr-0.5" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="bg-transparent text-amber-300 font-semibold text-xs focus:outline-none pr-1 cursor-pointer"
              >
                <option value="USD" className="bg-slate-900">USD ($)</option>
                <option value="RMB" className="bg-slate-900">RMB (¥ 7.20)</option>
                <option value="RUB" className="bg-slate-900">RUB (₽ 90)</option>
                <option value="EUR" className="bg-slate-900">EUR (€ 0.92)</option>
                <option value="KZT" className="bg-slate-900">KZT (₸ 480)</option>
              </select>
            </div>

            {/* Rates Settings */}
            <button
              onClick={() => setShowRatesModal(!showRatesModal)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
              title="Exchange Rate Settings"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Exchange Rate Customization Drawer */}
        {showRatesModal && (
          <div className="mb-3 p-3 bg-slate-800/90 rounded-lg border border-amber-500/30 text-xs flex flex-wrap items-center gap-4 animate-fadeIn">
            <span className="font-semibold text-amber-400">1 USD Exchange Rates:</span>
            <div className="flex items-center gap-1">
              <label className="text-slate-400">RMB (¥):</label>
              <input
                type="number"
                step="0.01"
                value={exchangeRates.RMB}
                onChange={(e) => setExchangeRates({ ...exchangeRates, RMB: parseFloat(e.target.value) || 7.2 })}
                className="w-16 bg-slate-900 text-slate-200 border border-slate-700 rounded px-1.5 py-0.5"
              />
            </div>
            <div className="flex items-center gap-1">
              <label className="text-slate-400">RUB (₽):</label>
              <input
                type="number"
                step="0.1"
                value={exchangeRates.RUB}
                onChange={(e) => setExchangeRates({ ...exchangeRates, RUB: parseFloat(e.target.value) || 90 })}
                className="w-16 bg-slate-900 text-slate-200 border border-slate-700 rounded px-1.5 py-0.5"
              />
            </div>
            <div className="flex items-center gap-1">
              <label className="text-slate-400">EUR (€):</label>
              <input
                type="number"
                step="0.01"
                value={exchangeRates.EUR}
                onChange={(e) => setExchangeRates({ ...exchangeRates, EUR: parseFloat(e.target.value) || 0.92 })}
                className="w-16 bg-slate-900 text-slate-200 border border-slate-700 rounded px-1.5 py-0.5"
              />
            </div>
            <div className="flex items-center gap-1">
              <label className="text-slate-400">KZT (₸):</label>
              <input
                type="number"
                step="1"
                value={exchangeRates.KZT || 480}
                onChange={(e) => setExchangeRates({ ...exchangeRates, KZT: parseFloat(e.target.value) || 480 })}
                className="w-16 bg-slate-900 text-slate-200 border border-slate-700 rounded px-1.5 py-0.5"
              />
            </div>
            <button
              onClick={() => setShowRatesModal(false)}
              className="ml-auto px-2 py-0.5 bg-amber-500 text-slate-950 font-medium rounded hover:bg-amber-400"
            >
              Save & Close
            </button>
          </div>
        )}

        {/* Primary Functional Tabs Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab('poster')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'poster'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>📱 手机一键海报 (Mobile Poster Studio)</span>
            {cartCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-400 text-slate-950 text-[10px] font-black rounded-full shadow">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'calculator'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>🧮 智能算价算折扣 (Order Quote Calc)</span>
            {cartCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-400 text-slate-950 text-[10px] font-black rounded-full shadow animate-pulse">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('charts')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'charts'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>📊 价格趋势图表 (Tier Analytics)</span>
          </button>

          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'catalog'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <PackageCheck className="w-4 h-4" />
            <span>📦 完整规格价目 (Full Catalog)</span>
          </button>

          <button
            onClick={() => setActiveTab('quotation')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'quotation'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>📋 商务报价单 Sheet (Quotation Sheet)</span>
          </button>

          <button
            onClick={() => setActiveTab('pi')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'pi'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>📄 形式发票 / PI合同 (Proforma Invoice)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
