import React, { useState } from 'react';
import { Currency, Language, CartItem } from './types';
import { DEFAULT_EXCHANGE_RATES } from './data/quotationData';
import { Header } from './components/Header';
import { PosterStudio } from './components/PosterStudio';
import { QuoteCalculator } from './components/QuoteCalculator';
import { PriceCharts } from './components/PriceCharts';
import { ProductCatalog } from './components/ProductCatalog';
import { ProformaInvoice } from './components/ProformaInvoice';
import { QuotationSheet } from './components/QuotationSheet';

export default function App() {
  const [activeTab, setActiveTab] = useState<'poster' | 'calculator' | 'charts' | 'catalog' | 'pi' | 'quotation'>('quotation');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [language, setLanguage] = useState<Language>('ZH_RU');
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>(DEFAULT_EXCHANGE_RATES);
  const [customClientName, setCustomClientName] = useState('ООО ПромИнструмент / Moscow Client');

  // Initial cart state with best-selling drill bit sets
  const [cartItems, setCartItems] = useState<CartItem[]>([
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

  const currentExchangeRate = exchangeRates[currency] || 1.0;

  const handleAddToCartFromCatalog = (newItem: CartItem) => {
    setCartItems((prev) => [...prev, newItem]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-amber-500 selection:text-slate-950">
      
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currency={currency}
        setCurrency={setCurrency}
        language={language}
        setLanguage={setLanguage}
        exchangeRates={exchangeRates}
        setExchangeRates={setExchangeRates}
        cartCount={cartItems.length}
      />

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Tab 1: Mobile Poster Studio */}
        {activeTab === 'poster' && (
          <PosterStudio
            currency={currency}
            language={language}
            exchangeRate={currentExchangeRate}
            cartItems={cartItems}
            setCartItems={setCartItems}
            customClientName={customClientName}
            setCustomClientName={setCustomClientName}
          />
        )}

        {/* Tab 2: Quote Calculator & Cart */}
        {activeTab === 'calculator' && (
          <QuoteCalculator
            currency={currency}
            language={language}
            exchangeRate={currentExchangeRate}
            cartItems={cartItems}
            setCartItems={setCartItems}
            customClientName={customClientName}
            setCustomClientName={setCustomClientName}
            onGeneratePoster={() => setActiveTab('poster')}
            onGeneratePI={() => setActiveTab('pi')}
            onGenerateQuotationSheet={() => setActiveTab('quotation')}
          />
        )}

        {/* Tab 3: Price Charts & Analytics */}
        {activeTab === 'charts' && (
          <PriceCharts
            currency={currency}
            language={language}
            exchangeRate={currentExchangeRate}
          />
        )}

        {/* Tab 4: Full Catalog & Specs */}
        {activeTab === 'catalog' && (
          <ProductCatalog
            currency={currency}
            language={language}
            exchangeRate={currentExchangeRate}
            cartItems={cartItems}
            setCartItems={setCartItems}
            onAddToCart={handleAddToCartFromCatalog}
            setActiveTab={setActiveTab}
          />
        )}

        {/* Tab 5: Official Commercial Quotation Sheet (正式商务报价单) */}
        {activeTab === 'quotation' && (
          <QuotationSheet
            currency={currency}
            language={language}
            exchangeRate={currentExchangeRate}
            cartItems={cartItems}
            setCartItems={setCartItems}
            customClientName={customClientName}
            setCustomClientName={setCustomClientName}
            onNavigateTab={setActiveTab}
          />
        )}

        {/* Tab 6: Proforma Invoice (PI 合同 / 形式发票) */}
        {activeTab === 'pi' && (
          <ProformaInvoice
            currency={currency}
            language={language}
            exchangeRate={currentExchangeRate}
            cartItems={cartItems}
            setCartItems={setCartItems}
            customClientName={customClientName}
            onBackToCalculator={() => setActiveTab('calculator')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Multi-functional Carbide Drill Bits Commercial Quotation & Mobile Poster Generator</p>
          <p className="mt-1 text-[11px] text-slate-600">
            Multi-currency (USD / RMB / RUB / EUR / KZT) • Dual Language (Chinese / Russian / English) • Instant PNG Poster Export
          </p>
        </div>
      </footer>
    </div>
  );
}
