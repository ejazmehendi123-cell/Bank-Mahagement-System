import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import StatCard from '../components/common/StatCard';
import TransactionRow from '../components/common/TransactionRow';
import Spinner from '../components/common/Spinner';
import { Wallet, TrendingUp, TrendingDown, CreditCard, Plus, ArrowRight, Landmark } from 'lucide-react';
import toast from 'react-hot-toast';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function Dashboard() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [acctType, setAcctType] = useState('savings');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/analytics/summary');
      setSummary(data.summary);
    } catch {
      toast.error('Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const createAccount = async () => {
    setCreating(true);
    try {
      await api.post('/accounts', { accountType: acctType });
      toast.success(`${acctType} account created!`);
      setShowCreate(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create account.');
    } finally {
      setCreating(false);
    }
  };

  const myIds = summary?.accounts?.map(a => String(a._id)) || [];

  if (loading) return (
    <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Your financial overview at a glance</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> New Account
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Balance"   value={fmt(summary?.totalBalance   || 0)} icon={Wallet}       color="blue"  subtitle={`${summary?.accountCount || 0} account(s)`} />
        <StatCard title="Monthly Inflow"  value={fmt(summary?.monthlyInflow  || 0)} icon={TrendingUp}   color="green" subtitle="This month" />
        <StatCard title="Monthly Outflow" value={fmt(summary?.monthlyOutflow || 0)} icon={TrendingDown}  color="red"   subtitle="This month" />
        <StatCard title="Total Accounts"  value={summary?.accountCount || 0}        icon={CreditCard}   color="purple" subtitle="Active accounts" />
      </div>

      {/* Accounts */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">My Accounts</h2>
        </div>
        {!summary?.accounts?.length ? (
          <div className="card flex flex-col items-center py-12 text-center">
            <Landmark size={40} className="text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No accounts yet</p>
            <p className="text-gray-400 text-sm mt-1">Create your first bank account to get started</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary mt-4 text-sm">
              <Plus size={15} className="inline mr-1" /> Create Account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {summary.accounts.map(acct => (
              <div key={acct._id}
                onClick={() => navigate(`/accounts/${acct._id}`)}
                className="relative overflow-hidden rounded-2xl p-5 cursor-pointer
                  bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-lg
                  hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group">
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -mr-8 -mt-8" />
                <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full bg-white/5 -ml-6 -mb-6" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-semibold uppercase tracking-widest text-primary-200">{acct.accountType}</span>
                    <CreditCard size={20} className="text-primary-200" />
                  </div>
                  <p className="text-2xl font-bold mb-1">{fmt(acct.balance)}</p>
                  <p className="text-primary-200 text-xs">Available Balance</p>
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xs font-mono text-primary-200">{acct.accountNumber}</p>
                    <ArrowRight size={14} className="text-primary-300 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
          <button onClick={() => navigate('/transactions')} className="text-sm text-primary-600 hover:underline font-medium">
            View all →
          </button>
        </div>
        {!summary?.recentTransactions?.length ? (
          <div className="text-center py-8 text-gray-400">
            <p>No transactions yet. Make a deposit to get started!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {summary.recentTransactions.map(txn => (
              <TransactionRow key={txn._id} txn={txn} myAccountIds={myIds} />
            ))}
          </div>
        )}
      </div>

      {/* Create Account Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-slide-up">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Create New Account</h3>
            <div className="space-y-3 mb-5">
              {['savings', 'checking', 'business'].map(type => (
                <label key={type}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors
                    ${acctType === type ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="type" value={type} checked={acctType === type}
                    onChange={() => setAcctType(type)} className="text-primary-600" />
                  <div>
                    <p className="font-medium text-gray-900 capitalize">{type}</p>
                    <p className="text-xs text-gray-400">
                      {type === 'savings' ? 'Earn interest on deposits' : type === 'checking' ? 'For everyday transactions' : 'For business operations'}
                    </p>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowCreate(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={createAccount} disabled={creating} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {creating ? <><Spinner size="sm"/>Creating...</> : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
