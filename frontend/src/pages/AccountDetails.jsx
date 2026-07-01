import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import TransactionRow from '../components/common/TransactionRow';
import Spinner from '../components/common/Spinner';
import { ArrowDownLeft, ArrowUpRight, CreditCard, ChevronLeft, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function AccountDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [txns,    setTxns]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(null); // 'deposit' | 'withdraw'
  const [amount,  setAmount]  = useState('');
  const [desc,    setDesc]    = useState('');
  const [busy,    setBusy]    = useState(false);

  const load = useCallback(async () => {
    try {
      const [acctRes, txnRes] = await Promise.all([
        api.get(`/accounts/${id}`),
        api.get(`/transactions?accountId=${id}&limit=15`),
      ]);
      setAccount(acctRes.data.account);
      setTxns(txnRes.data.transactions);
    } catch {
      toast.error('Failed to load account.');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);

  const handleAction = async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) { toast.error('Enter a valid amount.'); return; }
    setBusy(true);
    try {
      const endpoint = modal === 'deposit' ? `/accounts/${id}/deposit` : `/accounts/${id}/withdraw`;
      const { data } = await api.post(endpoint, { amount: Number(amount), description: desc });
      toast.success(data.message);
      setAccount(prev => ({ ...prev, balance: data.balance }));
      setModal(null); setAmount(''); setDesc('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transaction failed.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <ChevronLeft size={16} /> Back to Dashboard
      </button>

      {/* Account Card */}
      <div className="relative overflow-hidden rounded-2xl p-6
        bg-gradient-to-br from-primary-600 to-primary-900 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/10 -mr-10 -mt-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/5 -ml-8 -mb-8" />
        <div className="relative">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-primary-200 text-xs uppercase tracking-widest font-semibold">{account?.accountType} Account</p>
              <p className="text-white font-mono text-sm mt-1">{account?.accountNumber}</p>
            </div>
            <CreditCard size={32} className="text-primary-300" />
          </div>
          <p className="text-4xl font-bold">{fmt(account?.balance || 0)}</p>
          <p className="text-primary-200 text-sm mt-1">Available Balance</p>
        </div>
      </div>

      {/* Info row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Account Type', value: account?.accountType?.toUpperCase() },
          { label: 'Currency',     value: account?.currency || 'INR' },
          { label: 'Daily Limit',  value: fmt(account?.dailyLimit  || 0) },
          { label: 'Monthly Limit',value: fmt(account?.monthlyLimit || 0) },
        ].map(({ label, value }) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className="font-bold text-gray-900 text-sm">{value}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button onClick={() => setModal('deposit')}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition-colors shadow-sm">
          <ArrowDownLeft size={18} /> Deposit
        </button>
        <button onClick={() => setModal('withdraw')}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors shadow-sm">
          <ArrowUpRight size={18} /> Withdraw
        </button>
      </div>

      {/* Transactions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaction History</h2>
        {!txns.length ? (
          <div className="text-center py-10 text-gray-400">
            <Info size={32} className="mx-auto mb-2 text-gray-300" />
            <p>No transactions for this account yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {txns.map(txn => <TransactionRow key={txn._id} txn={txn} myAccountIds={[String(id)]} />)}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-slide-up">
            <h3 className="text-lg font-bold text-gray-900 mb-1 capitalize">{modal} Money</h3>
            <p className="text-sm text-gray-400 mb-5">Current balance: <span className="font-semibold text-gray-700">{fmt(account?.balance)}</span></p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (₹)</label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                  placeholder="0.00" className="input text-lg font-semibold" min="1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description (optional)</label>
                <input type="text" value={desc} onChange={e => setDesc(e.target.value)}
                  placeholder="e.g. Salary, Bill payment..." className="input" maxLength={100} />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { setModal(null); setAmount(''); setDesc(''); }} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleAction} disabled={busy}
                className={`flex-1 flex items-center justify-center gap-2 font-semibold py-2.5 px-5 rounded-xl transition-all active:scale-95
                  ${modal === 'deposit' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white`}>
                {busy ? <><Spinner size="sm"/>Processing...</> : `Confirm ${modal}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
