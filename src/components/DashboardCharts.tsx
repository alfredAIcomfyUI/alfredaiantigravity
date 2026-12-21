import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Language, PartnerBalance, Trip } from '../types';
import { translations } from '../i18n/translations';
import { formatMoney } from '../lib/calc';

interface DashboardChartsProps {
  trip: Trip;
  balances: PartnerBalance[];
  lang: Language;
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  trip,
  balances,
  lang,
}) => {
  const t = translations[lang].charts;

  const categoryData = useMemo(() => {
    const totals = new Map<string, number>();
    for (const tx of trip.transactions) {
      totals.set(tx.categoryId, (totals.get(tx.categoryId) ?? 0) + tx.baseTotalCents);
    }
    return trip.categories
      .map((cat) => ({
        name: cat.name,
        color: cat.color,
        cents: totals.get(cat.id) ?? 0,
        value: Number(((totals.get(cat.id) ?? 0) / 100).toFixed(2)),
      }))
      .filter((d) => d.cents > 0)
      .sort((a, b) => b.cents - a.cents);
  }, [trip]);

  const partnerData = useMemo(() => {
    return balances.map((b) => ({
      name: b.name,
      paid: Number((b.totalPaidCents / 100).toFixed(2)),
      share: Number((b.totalShareCents / 100).toFixed(2)),
    }));
  }, [balances]);

  if (trip.transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        {t.noData}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
      {/* Category Donut */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-800 sm:mb-4">{t.byCategory}</h3>
        <div className="h-56 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
              >
                {categoryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val: number) =>
                  formatMoney(Math.round(val * 100), trip.baseCurrency)
                }
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Paid vs Share Bar Chart */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-800 sm:mb-4">{t.paidVsShare}</h3>
        <div className="h-56 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={partnerData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip
                formatter={(val: number) =>
                  formatMoney(Math.round(val * 100), trip.baseCurrency)
                }
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="paid"
                name={t.paidLabel}
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="share"
                name={t.shareLabel}
                fill="#94a3b8"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
