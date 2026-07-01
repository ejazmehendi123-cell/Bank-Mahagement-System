import React from 'react';
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import { format } from 'date-fns';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function TransactionRow({ txn, myAccountIds = [] }) {
  const isCredit =
    txn.type === 'deposit' ||
    (txn.type === 'transfer' && myAccountIds.includes(String(txn.toAccount?._id || txn.toAccount)));

  const icon = txn.type === 'transfer'
    ? <ArrowLeftRight size={16} />
    : isCredit ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />;

  const iconBg  = isCredit ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600';
  const amtColor = isCredit ? 'text-green-600' : 'text-red-600';
  const sign     = isCredit ? '+' : '-';

  const typeBadge = {
    deposit:    'badge-green',
    withdrawal: 'badge-red',
    transfer:   'badge-blue',
    credit:     'badge-green',
  }[txn.type] || 'badge-gray';

  return (
    <div className="flex items-center gap-4 py-3 px-1 hover:bg-gray-50 rounded-xl transition-colors group">
      <div className={`p-2.5 rounded-xl flex-shrink-0 ${iconBg}`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{txn.description || 'Transaction'}</p>
        <p className="text-xs text-gray-400">{format(new Date(txn.createdAt), 'dd MMM yyyy, hh:mm a')}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <p className={`text-sm font-bold ${amtColor}`}>{sign}{fmt(txn.amount)}</p>
        <span className={typeBadge}>{txn.type}</span>
      </div>
    </div>
  );
}
