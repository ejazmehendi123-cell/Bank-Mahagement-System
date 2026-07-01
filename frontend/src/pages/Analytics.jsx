import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, Tooltip,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend
} from 'recharts';
import toast from 'react-hot-toast';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const CATEGORY_COLORS = {
  food:'#f59e0b', transport:'#3b82f6', shopping:'#8b5cf6',
  bills:'#ef4444', salary:'#22c55e', transfer:'#6366f1', other:'#94a3b8',
};

const fmt = (v) => `₹${Number(v).toLocaleString('en-IN')}`;

export default function Analytics() {
  const [monthly,    setMonthly]    = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    Promise.all([api.get('/analytics/monthly'), api.get('/analytics/categories')])
      .then(([mRes, cRes]) => {
        // Process monthly data into chart-friendly shape
        const map = {};
        mRes.data.data.forEach(d => {
          const key = `${MONTHS[d._id.month - 1]} ${d._id.year}`;
          if (!map[key]) map[key] = { name: key, deposit: 0, withdrawal: 0, transfer: 0 };
          map[key][d._id.type] = d.total;
        });
        setMonthly(Object.values(map));
        setCategories(cRes.data.data.map(d => ({ name: d._id, value: d.total, count: d.count })));
      })
      .catch(() => toast.error('Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>;

  const totalSpend = categories.reduce((s, c) => s + c.value, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Visual insights into your financial activity</p>
      </div>

      {/* Monthly bar chart */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Monthly Transaction Volume</h2>
        {monthly.length === 0 ? (
          <div className="text-center py-12 text-gray-400">No data available yet.</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthly} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ borderRadius:'12px', border:'none', boxShadow:'0 4px 24px rgba(0,0,0,0.08)' }} />
              <Legend />
              <Bar dataKey="deposit"    name="Deposits"    fill="#22c55e" radius={[4,4,0,0]} />
              <Bar dataKey="withdrawal" name="Withdrawals" fill="#ef4444" radius={[4,4,0,0]} />
              <Bar dataKey="transfer"   name="Transfers"   fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category - Pie */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Spending by Category (This Month)</h2>
          {categories.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No spending data this month.</div>
          ) : (
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={categories} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50}>
                    {categories.map((c, i) => (
                      <Cell key={c.name} fill={CATEGORY_COLORS[c.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v)} contentStyle={{ borderRadius:'12px', border:'none' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 w-full mt-2">
                {categories.map(c => (
                  <div key={c.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: CATEGORY_COLORS[c.name] || '#94a3b8' }} />
                    <span className="text-xs text-gray-600 capitalize truncate">{c.name}</span>
                    <span className="text-xs text-gray-400 ml-auto">{((c.value/totalSpend)*100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Monthly trend line */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Deposit Trend</h2>
          {monthly.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No data available yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthly} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip formatter={(v) => fmt(v)} contentStyle={{ borderRadius:'12px', border:'none' }} />
                <Line type="monotone" dataKey="deposit" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 4 }} name="Deposits" />
                <Line type="monotone" dataKey="withdrawal" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 4 }} name="Withdrawals" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category breakdown table */}
      {categories.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Spending Breakdown</h2>
          <div className="space-y-3">
            {categories.map(c => (
              <div key={c.name} className="flex items-center gap-4">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: CATEGORY_COLORS[c.name] || '#94a3b8' }} />
                <span className="text-sm font-medium text-gray-700 capitalize w-24">{c.name}</span>
                <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{ width:`${(c.value/totalSpend)*100}%`, background: CATEGORY_COLORS[c.name] || '#94a3b8' }} />
                </div>
                <span className="text-sm font-semibold text-gray-800 w-28 text-right">{fmt(c.value)}</span>
                <span className="text-xs text-gray-400 w-16 text-right">{c.count} txn(s)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
