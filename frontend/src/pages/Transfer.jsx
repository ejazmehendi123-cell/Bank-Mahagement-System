import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import { Send, Shield, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [form,     setForm]     = useState({ fromAccountId:'', toAccountNumber:'', amount:'', description:'' });
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    api.get('/accounts').then(r => setAccounts(r.data.accounts)).finally(() => setFetching(false));
  }, []);

  const fromAcct = accounts.find(a => a._id === form.fromAccountId);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fromAccountId || !form.toAccountNumber || !form.amount)
      { toast.error('Please fill all required fields.'); return; }
    if (Number(form.amount) <= 0) { toast.error('Amount must be greater than 0.'); return; }
    if (fromAcct && Number(form.amount) > fromAcct.balance)
      { toast.error('Insufficient balance.'); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/accounts/transfer', {
        fromAccountId: form.fromAccountId,
        toAccountNumber: form.toAccountNumber,
        amount: Number(form.amount),
        description: form.description || `Transfer to ${form.toAccountNumber}`,
      });
      setSuccess(data);
      setForm({ fromAccountId:'', toAccountNumber:'', amount:'', description:'' });
      toast.success(data.message);
      // Refresh accounts
      const r = await api.get('/accounts');
      setAccounts(r.data.accounts);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transfer failed.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Transfer Money</h1>
        <p className="text-gray-500 text-sm mt-0.5">Send funds to any BankPro account instantly</p>
      </div>

      {success && (
        <div className="card border-green-100 bg-green-50 flex items-center gap-4">
          <CheckCircle size={28} className="text-green-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-green-800">Transfer Successful!</p>
            <p className="text-sm text-green-600">{success.message}</p>
            <p className="text-xs text-green-500 mt-0.5">New balance: {fmt(success.balance)}</p>
          </div>
          <button onClick={() => setSuccess(null)} className="ml-auto text-green-400 hover:text-green-600 text-lg font-bold">×</button>
        </div>
      )}

      <div className="card shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* From Account */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">From Account *</label>
            <select name="fromAccountId" value={form.fromAccountId} onChange={handleChange} className="input" required>
              <option value="">Select source account</option>
              {accounts.map(a => (
                <option key={a._id} value={a._id}>
                  {a.accountNumber} ({a.accountType}) — {fmt(a.balance)}
                </option>
              ))}
            </select>
            {fromAcct && (
              <p className="text-xs text-gray-400 mt-1">
                Available: <span className="font-semibold text-gray-700">{fmt(fromAcct.balance)}</span>
              </p>
            )}
          </div>

          {/* To Account */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">To Account Number *</label>
            <input name="toAccountNumber" value={form.toAccountNumber} onChange={handleChange}
              placeholder="e.g. BP12345678" className="input font-mono" required />
            <p className="text-xs text-gray-400 mt-1">Enter the recipient's BankPro account number</p>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (₹) *</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">₹</span>
              <input name="amount" type="number" value={form.amount} onChange={handleChange}
                placeholder="0.00" className="input pl-8 text-lg font-semibold" min="1" step="0.01" required />
            </div>
            {fromAcct && form.amount && Number(form.amount) > fromAcct.balance && (
              <p className="text-xs text-red-500 mt-1">⚠ Insufficient balance</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description (optional)</label>
            <input name="description" value={form.description} onChange={handleChange}
              placeholder="Payment for rent, Friend's birthday, etc." className="input" maxLength={100} />
          </div>

          {/* Summary */}
          {form.fromAccountId && form.toAccountNumber && form.amount && (
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Transfer Summary</p>
              <div className="flex justify-between text-sm"><span className="text-gray-500">From</span><span className="font-medium">{fromAcct?.accountNumber}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">To</span><span className="font-medium font-mono">{form.toAccountNumber}</span></div>
              <div className="flex justify-between text-sm border-t border-gray-200 pt-2 mt-2">
                <span className="text-gray-500">Amount</span>
                <span className="font-bold text-primary-600">{fmt(form.amount)}</span>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading || !accounts.length}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base">
            {loading ? <><Spinner size="sm" /> Processing...</> : <><Send size={18} /> Transfer Now</>}
          </button>
        </form>

        <div className="flex items-center gap-2 mt-5 pt-5 border-t border-gray-100 text-xs text-gray-400">
          <Shield size={13} /> Transfers are encrypted and secured with JWT authentication
        </div>
      </div>
    </div>
  );
}
