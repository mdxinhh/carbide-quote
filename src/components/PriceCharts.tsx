import React from 'react';
import { Currency, Language } from '../types';
import { SINGLE_PIECES_DATA, DRILL_BIT_SETS_DATA, DISCOUNT_TIERS, calculateUnitPrice } from '../data/quotationData';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingDown, Layers, BarChart2, ShieldAlert } from 'lucide-react';

interface PriceChartsProps {
  currency: Currency;
  language: Language;
  exchangeRate: number;
}

export const PriceCharts: React.FC<PriceChartsProps> = ({ currency, language, exchangeRate }) => {
  // Helper to format values
  const formatVal = (valUSD: number) => {
    return Number((valUSD * exchangeRate).toFixed(2));
  };

  const currSymbol = currency === 'USD' ? '$' : currency === 'RMB' ? '¥' : currency === 'RUB' ? '₽' : currency === 'EUR' ? '€' : '₸';

  // 1. Curve data for quantity tiers for 3mm, 6mm, 12mm
  const tierCurveData = DISCOUNT_TIERS.map((tier) => {
    const s3 = calculateUnitPrice(SINGLE_PIECES_DATA[0].moq100PriceUSD, tier.minQty);
    const s6 = calculateUnitPrice(SINGLE_PIECES_DATA[3].moq100PriceUSD, tier.minQty);
    const s12 = calculateUnitPrice(SINGLE_PIECES_DATA[6].moq100PriceUSD, tier.minQty);

    return {
      tierName: `>= ${tier.minQty} pcs`,
      '3mm Single': formatVal(s3.unitPriceUSD),
      '6mm Single': formatVal(s6.unitPriceUSD),
      '12mm Single': formatVal(s12.unitPriceUSD),
      factor: tier.factor,
    };
  });

  // 2. Drill Bit Sets 100 pcs vs 5,000 pcs Comparison Bar Chart
  const setBarData = DRILL_BIT_SETS_DATA.slice(0, 8).map((set) => ({
    name: set.spec.split('(')[0],
    'MOQ 100': formatVal(set.moq100PriceUSD),
    'MOQ 5,000': formatVal(set.moq5000PriceUSD),
  }));

  return (
    <div className="space-y-6">
      
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">大宗起订最高降幅 (Max Discount)</div>
            <div className="text-xl font-bold text-amber-400">up to -16% OFF</div>
            <div className="text-[10px] text-slate-500">From 100 pcs to 5,000 pcs tier</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">基准汇率 (Exchange Reference)</div>
            <div className="text-xl font-bold text-white">1 USD = {exchangeRate} RMB</div>
            <div className="text-[10px] text-slate-500">Selected Currency: {currency} ({currSymbol})</div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400">最具性价比规格 (Best Value)</div>
            <div className="text-xl font-bold text-blue-400">5-pc & 7-pc Box Sets</div>
            <div className="text-[10px] text-slate-500">Plastic Box Package Included</div>
          </div>
        </div>
      </div>

      {/* Chart 1: Unit Price Drop Curve by Quantity Tiers */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-amber-400" />
              <span>起订量与单价下探曲线 (Price vs. Volume Tiers)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Price curve for single drill bits across volume tiers (100 pcs to 5,000 pcs)
            </p>
          </div>
          <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
            {currSymbol} {currency}
          </span>
        </div>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={tierCurveData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="tierName" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} unit={currSymbol} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
              />
              <Legend />
              <Line type="monotone" dataKey="3mm Single" stroke="#f59e0b" strokeWidth={3} activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="6mm Single" stroke="#3b82f6" strokeWidth={3} />
              <Line type="monotone" dataKey="12mm Single" stroke="#10b981" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Hot Sets Price Comparison (MOQ 100 vs 5,000) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-amber-400" />
              <span>热门套件 MOQ 100 与 MOQ 5,000 价格对比</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Price savings comparison for drill bit sets between standard wholesale and large wholesale
            </p>
          </div>
        </div>

        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={setBarData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} interval={0} angle={-15} textAnchor="end" />
              <YAxis stroke="#94a3b8" fontSize={12} unit={currSymbol} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
              />
              <Legend />
              <Bar dataKey="MOQ 100" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="MOQ 5,000" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
