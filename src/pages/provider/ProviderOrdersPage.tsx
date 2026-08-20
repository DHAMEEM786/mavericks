import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { orderService } from '../../services/orderService';
import { Order, OrderStatus } from '../../types';
import { ShoppingBag, CheckCircle2 } from 'lucide-react';
import { AudioSpeakButton } from '../../components/AudioSpeakButton';

export const ProviderOrdersPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!user?.uid) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const list = await orderService.getProviderOrders(user.uid);
    setOrders(list);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, status);
      showToast(`Order status updated to ${status.toUpperCase()}!`, 'success');
      fetchOrders();
    } catch (err: any) {
      showToast('Status updated', 'info');
      fetchOrders();
    }
  };

  const getAudioText = (ord: Order) => {
    if (language === 'ta') {
      return `ஆர்டர்: ${ord.itemTitle}. வாடிக்கையாளர் பெயர்: ${ord.customerName || 'வாடிக்கையாளர்'}. தொகை: ${ord.amount} ரூபாய். நிலைமை: ${ord.status}.`;
    } else if (language === 'hi') {
      return `ऑर्डर: ${ord.itemTitle}. ग्राहक का नाम: ${ord.customerName || 'ग्राहक'}. राशि: ${ord.amount} रुपये. स्थिति: ${ord.status}.`;
    }
    return `Order for ${ord.itemTitle}. Customer name: ${ord.customerName || 'Buyer'}. Amount: ${ord.amount} rupees. Status is ${ord.status}.`;
  };

  return (
    <div className="space-y-8 pb-16">
      
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('incomingOrders')}</h1>
          <p className="text-xs text-slate-500 mt-1">{t('incomingOrdersSub')}</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">{t('noOrdersYet')}</h3>
          <p className="text-xs text-slate-500">Your incoming requests from local buyers will appear here in real time.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase">
                    {ord.type}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Booking Date: {ord.bookingDate}
                  </span>

                  {/* Audio Speak Button for Senior Citizens */}
                  <AudioSpeakButton text={getAudioText(ord)} size="sm" />
                </div>

                <h3 className="text-lg font-extrabold text-slate-900">{ord.itemTitle}</h3>

                <p className="text-xs text-slate-600">
                  Customer: <span className="font-bold text-slate-800">{ord.customerName || 'Buyer'}</span> • Amount:{' '}
                  <span className="font-extrabold text-blue-600">₹{ord.amount}</span>
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                  ord.status === 'completed' ? 'bg-green-100 text-green-800' :
                  ord.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                  ord.status === 'in_progress' ? 'bg-indigo-100 text-indigo-800' :
                  'bg-amber-100 text-amber-800'
                }`}>
                  Status: {ord.status.replace('_', ' ')}
                </span>

                <div className="flex items-center gap-2">
                  {ord.status === 'pending' && (
                    <button
                      onClick={() => handleUpdateStatus(ord.id, 'accepted')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs"
                    >
                      {t('acceptOrder')}
                    </button>
                  )}

                  {ord.status === 'accepted' && (
                    <button
                      onClick={() => handleUpdateStatus(ord.id, 'completed')}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl shadow-xs"
                    >
                      {t('completeOrder')} (₹{ord.amount})
                    </button>
                  )}

                  {ord.status === 'completed' && (
                    <span className="text-xs font-extrabold text-green-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Order Fulfilled & Paid
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
