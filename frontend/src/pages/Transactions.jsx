import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import TransactionRow from '../components/common/TransactionRow';
import Spinner from '../components/common/Spinner';
import { Search, Filter, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Transactions() {
  const [txns,     setTxns]     = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ type: '', startDate: '', endDate: '', accountId: '', page: 1 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
      const [txnRes, accRes] = await Promise.all([
        api.get(`/transactions?${params}`),
        api.get('/accounts'),
      ]);
      setTxns(txnRes.data.transactions);
      setPagination(txnRes.data.pagination);
      setAccounts(accRes.data.accounts);
    } catch {
      toast.error('Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const myIds = accounts.map(a => String(a._id));

  const handleFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));
  const changePage = (p) => setFilters(f => ({ ...f, page: p }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-500 text-sm mt-0.5">{pagination.total} total transactions</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select value={filters.type} onChange={e => handleFilter('type', e.target.value)} className="input text-sm">
            <option value="">All Types</option>
            <option value="deposit">Deposit</option>
            <option value="withdrawal">Withdrawal</option>
            <option value="transfer">Transfer</option>
          </select>
          <select value={filters.accountId} onChange={e => handleFilter('accountId', e.target.value)} className="input text-sm">
            <option value="">All Accounts</option>
            {accounts.map(a => (
              <option key={a._id} value={a._id}>{a.accountNumber} ({a.accountType})</option>
            ))}
          </select>
          <input type="date" value={filters.startDate} onChange={e => handleFilter('startDate', e.target.value)}
            className="input text-sm" placeholder="Start Date" />
          <input type="date" value={filters.endDate} onChange={e => handleFilter('endDate', e.target.value)}
            className="input text-sm" placeholder="End Date" />
        </div>
        <button onClick={() => setFilters({ type:'', startDate:'', endDate:'', accountId:'', page:1 })}
          className="text-xs text-primary-600 hover:underline mt-3 inline-block">
          Clear Filters
        </button>
      </div>

      {/* List */}
      <div className="card">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Spinner size="lg" /></div>
        ) : !txns.length ? (
          <div className="text-center py-14 text-gray-400">
            <Filter size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="font-medium">No transactions found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-50">
              {txns.map(txn => <TransactionRow key={txn._id} txn={txn} myAccountIds={myIds} />)}
            </div>
            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-400">Page {filters.page} of {pagination.pages}</p>
                <div className="flex gap-2">
                  <button onClick={() => changePage(filters.page - 1)} disabled={filters.page === 1}
                    className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => changePage(filters.page + 1)} disabled={filters.page === pagination.pages}
                    className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
