import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { orderService } from '../../services/orderService';
import { earningService } from '../../services/earningService';
import { Order, EarningTransaction } from '../../types';
import { TrendingUp, Wallet, CheckCircle2, Calendar, FileText, ArrowUpRight } from 'lucide-react';

export const ProviderEarningsPage: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<EarningTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Tab view control
  const [earningsTab, setEarningsTab] = useState<'sales' | 'gigs'>('sales');

  useEffect(() => {
    const fetchEarningsData = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [orderList, transList] = await Promise.all([
          orderService.getProviderOrders(user.uid),
          earningService.getUserEarnings(user.uid)
        ]);
        setOrders(orderList);
        setTransactions(transList);
      } catch (err) {
        console.error("Error fetching earnings data", err);
      }
      setLoading(false);
    };
    fetchEarningsData();
  }, [user]);

  // Calculations for Order status
  const completedOrders = orders.filter(o => o.status === 'completed');
  const paidOrdersSum = completedOrders.reduce((sum, o) => sum + o.amount, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'accepted' || o.status === 'in_progress');
  const pendingOrdersSum = pendingOrders.reduce((sum, o) => sum + o.amount, 0);

  // Calculations for Contract Gigs transactions status
  const paidTransactions = transactions.filter(t => t.status === 'PAID');
  const paidTransactionsSum = paidTransactions.reduce((sum, t) => sum + t.amount, 0);
  const pendingTransactions = transactions.filter(t => t.status === 'PENDING');
  const pendingTransactionsSum = pendingTransactions.reduce((sum, t) => sum + t.amount, 0);

  // Consolidated Values
  const finalPaidSum = paidOrdersSum + paidTransactionsSum;
  const finalPendingSum = pendingOrdersSum + pendingTransactionsSum;

  return (
    <div className="space-y-8 pb-16">
      
      {/* Earnings Hero Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl space-y-4">
        <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold text-blue-100 border border-white/20 inline-block">
          Earnings & Bank Payouts
        </span>
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-blue-205 uppercase tracking-wider font-bold">Total Earnings (Orders & Contract Gigs)</p>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight mt-1">
              ₹{finalPaidSum.toLocaleString('en-IN')}
            </h1>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-xs space-y-1">
            <p className="text-blue-105 font-semibold">Direct Bank Transfer Status</p>
            <p className="font-extrabold text-green-300 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Bank Account Verified
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Completed Payouts</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-black text-slate-900">₹{finalPaidSum.toLocaleString('en-IN')}</p>
          <p className="text-xs text-green-600 font-semibold">{completedOrders.length + paidTransactions.length} Completed Projects / Sales</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Active Bookings & Contracts</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-black text-slate-900">
            {pendingOrders.length + pendingTransactions.length}
          </p>
          <p className="text-xs text-slate-500">Currently in execution</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Income</span>
            <Wallet className="w-4 h-4 text-amber-505" />
          </div>
          <p className="text-3xl font-black text-slate-900">₹{finalPendingSum.toLocaleString('en-IN')}</p>
          <p className="text-xs text-amber-600 font-semibold">Credited upon milestone verification</p>
        </div>
      </div>

      {/* Transaction Details Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Statements Ledger</h2>
            <p className="text-xs text-slate-500">Detailed overview of completed work transactions.</p>
          </div>

          <div className="flex bg-slate-200/60 p-1 rounded-xl text-xs font-bold">
            <button 
              onClick={() => setEarningsTab('sales')}
              className={`px-4 py-1.5 rounded-lg transition-all ${earningsTab === 'sales' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-650 hover:bg-white/30'}`}
            >
              Customer Sales ({orders.length})
            </button>
            <button 
              onClick={() => setEarningsTab('gigs')}
              className={`px-4 py-1.5 rounded-lg transition-all ${earningsTab === 'gigs' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-650 hover:bg-white/30'}`}
            >
              Contract Gigs ({transactions.length})
            </button>
          </div>
        </div>

        {/* statement elements list */}
        <div className="p-6">
          {loading ? (
            <p className="text-xs text-slate-500 py-3 text-center">Loading statement entries...</p>
          ) : earningsTab === 'sales' ? (
            orders.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No client product or service orders found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 uppercase tracking-wider font-extrabold">
                      <th className="pb-3 pr-4">Order ID</th>
                      <th className="pb-3 pr-4">Item Name</th>
                      <th className="pb-3 pr-4">Buyer</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 text-right">Earning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-slate-100/50 hover:bg-slate-50/50 font-semibold text-slate-805">
                        <td className="py-3.5 pr-4 text-slate-600 font-mono text-[10px]">{o.id}</td>
                        <td className="py-3.5 pr-4">{o.itemName}</td>
                        <td className="py-3.5 pr-4">{o.customerName || "Customer"}</td>
                        <td className="py-3.5 pr-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            o.status === 'completed' ? 'bg-green-50 text-green-700 border border-green-100' :
                            'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right font-black text-slate-900">₹{o.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            transactions.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No gig or project applications milestones claimed yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 uppercase tracking-wider font-extrabold">
                      <th className="pb-3 pr-4">Transaction ID</th>
                      <th className="pb-3 pr-4">Description</th>
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3 pr-4">Payout Status</th>
                      <th className="pb-3 text-right">Earning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => (
                      <tr key={t.id} className="border-b border-slate-100/50 hover:bg-slate-50/50 font-semibold text-slate-805">
                        <td className="py-3.5 pr-4 text-slate-600 font-mono text-[10px]">{t.transactionId || t.id}</td>
                        <td className="py-3.5 pr-4">{t.description}</td>
                        <td className="py-3.5 pr-4 text-slate-450">{new Date(t.date).toLocaleDateString()}</td>
                        <td className="py-3.5 pr-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            t.status === 'PAID' ? 'bg-green-50 text-green-700 border border-green-100' :
                            'bg-amber-50 text-amber-705 border border-amber-100'
                          }`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right font-black text-slate-900 animate-pulse">₹{t.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </div>

    </div>
  );
};
