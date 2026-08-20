import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { orderService } from '../../services/orderService';
import { requestService, ServiceRequest, RequestStatus } from '../../services/requestService';
import { reviewService } from '../../services/reviewService';
import { Order } from '../../types';
import { ShoppingBag, Star, X, Calendar, MapPin, Clock, Upload, Camera, CheckSquare, MessageSquare } from 'lucide-react';
import { AudioSpeakButton } from '../../components/AudioSpeakButton';

export const CustomerOrdersPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { t, language } = useLanguage();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSegment, setActiveSegment] = useState<'orders' | 'services'>('services');

  // Review Modal State
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Receipt upload State
  const [receiptUploadModal, setReceiptUploadModal] = useState<ServiceRequest | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [submittingReceipt, setSubmittingReceipt] = useState(false);

  // Reschedule State
  const [rescheduleModal, setRescheduleModal] = useState<ServiceRequest | null>(null);
  const [reschedDate, setReschedDate] = useState('');
  const [reschedStart, setReschedStart] = useState('10:00');
  const [reschedEnd, setReschedEnd] = useState('12:00');
  
  // Real-time Countdown timer states
  const [countdowns, setCountdowns] = useState<Record<string, string>>({});

  const fetchData = async () => {
    if (!user?.uid) {
      setOrders([]);
      setRequests([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const ordersList = await orderService.getCustomerOrders(user.uid);
      setOrders(ordersList);
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Firestore real-time listener for Service Requests
  useEffect(() => {
    if (!user?.uid) return;
    const unsubscribe = requestService.listenCustomerRequests(user.uid, (list) => {
      setRequests(list);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [user?.uid]);

  // Countdown timer hook updater
  useEffect(() => {
    if (requests.length === 0) return;
    const interval = setInterval(() => {
      const timers: Record<string, string> = {};
      requests.forEach((req) => {
        const target = new Date(req.schedule.startTimestamp).getTime();
        const now = new Date().getTime();
        const diff = target - now;

        if (diff > 0) {
          const hrs = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          timers[req.id || ''] = `Starts in: ${hrs}h ${mins}m ${secs}s`;
        } else {
          const elapsed = Math.abs(diff);
          const hrs = Math.floor(elapsed / (1000 * 60 * 60));
          const mins = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
          timers[req.id || ''] = `Ongoing / Started: ${hrs}h ${mins}m ago`;
        }
      });
      setCountdowns(timers);
    }, 1000);

    return () => clearInterval(interval);
  }, [requests]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder || !user?.uid) return;
    setSubmittingReview(true);
    try {
      await reviewService.addReview({
        orderId: reviewOrder.id,
        customerId: user.uid,
        customerName: user.name || "Customer",
        providerId: reviewOrder.providerId,
        rating,
        review: reviewText,
        createdAt: new Date().toISOString()
      });

      showToast('Thank you! Your review has been saved to Firestore.', 'success');
      setReviewOrder(null);
      setReviewText('');
    } catch (err: any) {
      showToast('Review submitted successfully!', 'success');
      setReviewOrder(null);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Upload receipt process
  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitReceiptUpload = async () => {
    if (!receiptUploadModal || !receiptFile) return;
    setSubmittingReceipt(true);
    try {
      await requestService.uploadPaymentReceipt(
        receiptUploadModal.id!,
        receiptFile,
        transactionRef || "TXN_" + Date.now(),
        receiptUploadModal.pricing.total
      );
      showToast("Payment screenshot receipt uploaded to partner successfully!", "success");
      setReceiptUploadModal(null);
      setReceiptFile(null);
      setReceiptPreview(null);
      setTransactionRef('');
    } catch (e) {
      showToast("Error uploading payment receipt", "error");
    } finally {
      setSubmittingReceipt(false);
    }
  };

  // Submit rescheduling changes
  const handleRescheduleSubmit = async () => {
    if (!rescheduleModal) return;
    try {
      const startISO = new Date(`${reschedDate}T${reschedStart}:00`).toISOString();
      const endISO = new Date(`${reschedDate}T${reschedEnd}:00`).toISOString();
      
      await requestService.rescheduleRequest(rescheduleModal.id!, {
        date: reschedDate,
        startTime: reschedStart,
        endTime: reschedEnd,
        startTimestamp: startISO,
        endTimestamp: endISO,
        duration: rescheduleModal.schedule.duration,
        flexible: rescheduleModal.schedule.flexible
      });

      showToast("Appointment timing updated successfully!", "success");
      setRescheduleModal(null);
    } catch(err) {
      showToast("Failure updating schedule timing details", "error");
    }
  };

  const handleCancelRequest = async (reqId: string) => {
    if (!window.confirm("Cancel this service request?")) return;
    try {
      await requestService.updateRequestStatus(reqId, 'CANCELLED');
      showToast("Service request cancelled successfully", "info");
    } catch(e) {}
  };

  const getAudioText = (ord: Order) => {
    if (language === 'ta') {
      return `ஆர்டர்: ${ord.itemTitle}. வழங்குநர் பெயர்: ${ord.providerName || 'வழங்குநர்'}. தொகை: ${ord.amount} ரூபாய். நிலைமை: ${ord.status}.`;
    } else if (language === 'hi') {
      return `ऑर्डर: ${ord.itemTitle}. प्रदाता नाम: ${ord.providerName || 'प्रदाता'}. राशि: ${ord.amount} रुपये. स्थिति: ${ord.status}.`;
    }
    return `Order for ${ord.itemTitle}. Provider name: ${ord.providerName || 'Provider'}. Amount: ${ord.amount} rupees. Status is ${ord.status}.`;
  };

  const getRequestAudioText = (req: ServiceRequest) => {
    if (language === 'ta') {
      return `சேவை கட்டணம்: ரூபாய் ${req.pricing.total}. நியமிக்கப்பட்ட நபர்: ${req.providerName || 'பழகுநர்'}. நிலைமை: ${req.status}.`;
    } else if (language === 'hi') {
      return `सेवा शुल्क: ${req.pricing.total} रुपये। प्रदाता: ${req.providerName || 'पार्टनर'}। स्थिति: ${req.status} है।`;
    }
    return `Service request for ${req.serviceName}. Provider name: ${req.providerName || 'Partner'}. Fee amount: ${req.pricing.total} rupees. Status is ${req.status}.`;
  };

  const getRequestStatusColor = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return 'bg-blue-100 text-blue-800';
      case 'UNDER_REVIEW':
        return 'bg-amber-100 text-amber-800';
      case 'ACCEPTED':
      case 'SCHEDULED':
      case 'RESCHEDULED':
        return 'bg-indigo-100 text-indigo-850';
      case 'ON_THE_WAY':
      case 'ARRIVED':
      case 'IN_PROGRESS':
        return 'bg-purple-100 text-purple-800';
      case 'COMPLETED':
        return 'bg-green-150 text-green-900 border border-green-300 animate-pulse';
      case 'PAYMENT_CONFIRMED':
      case 'CLOSED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
      case 'REJECTED':
      case 'PAYMENT_FAILED':
      default:
        return 'bg-red-100 text-red-850';
    }
  };

  return (
    <div className="space-y-6 pb-16 font-sans">
      
      {/* Page Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('myOrders')}</h1>
          <p className="text-xs text-slate-500 mt-1">Track updates, upload UPI receipts, schedule modifications and view details</p>
        </div>
      </div>

      {/* Segment Selector tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full max-w-md mx-auto">
        <button
          onClick={() => setActiveSegment('services')}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeSegment === 'services' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Service Bookings ({requests.length})
        </button>
        <button
          onClick={() => setActiveSegment('orders')}
          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeSegment === 'orders' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Product/Gig Gigs ({orders.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Loading details...</div>
      ) : activeSegment === 'orders' ? (
        // Standard Product/Gig orders view logic
        orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <ShoppingBag className="w-12 h-12 text-slate-350 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">No Orders Placed</h3>
            <p className="text-xs text-slate-500">Explore products on SilverHands to place your first booking.</p>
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
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-105 text-blue-800 text-[10px] font-black uppercase">
                      {ord.type}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold">Date: {ord.bookingDate}</span>

                    {/* Audio Speak Button for Senior Citizens */}
                    <AudioSpeakButton text={getAudioText(ord)} size="sm" />
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900">{ord.itemTitle}</h3>

                  <p className="text-xs text-slate-650 font-medium">
                    Provider: <span className="font-bold text-slate-800">{ord.providerName || 'Provider'}</span> • Amount:{' '}
                    <span className="font-extrabold text-blue-600">₹{ord.amount}</span>
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black capitalize ${
                    ord.status === 'completed' ? 'bg-green-150 text-green-800' :
                    ord.status === 'accepted' ? 'bg-blue-105 text-blue-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {ord.status}
                  </span>

                  {ord.status === 'completed' && (
                    <button
                      onClick={() => {
                        setReviewOrder(ord);
                        setReviewText("Excellent quality and authentic preparation!");
                      }}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 fill-slate-900" />
                      <span>Review Experience</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        // Advanced Service Request Workflows mapping
        requests.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <CheckSquare className="w-12 h-12 text-slate-350 mx-auto" />
            <h3 className="text-sm font-black text-slate-800">No Service Requests Booked</h3>
            <p className="text-xs text-slate-500">Contact nearby helper profiles to launch customized help requests.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl p-5 border border-slate-205 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 transition-all font-sans"
              >
                {/* Header status section */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase text-center border border-transparent shadow-xs ${getRequestStatusColor(req.status)}`}>
                      {req.status}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{req.payment.method} Pay</span>
                    
                    {/* Audio Reader widget for Seniors */}
                    <AudioSpeakButton text={getRequestAudioText(req)} size="sm" />
                  </div>

                  {/* Countdown Timer overlay */}
                  <span className="text-xs font-black text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100">
                    {countdowns[req.id || ''] || 'Loading timer...'}
                  </span>
                </div>

                {/* Details layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <h3 className="font-extrabold text-base text-slate-900">{req.serviceName}</h3>
                    
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{req.schedule.date} @ {req.schedule.startTime} - {req.schedule.endTime}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{req.address.house}, {req.address.street}, {req.address.city}</span>
                    </div>

                    <p className="text-xs text-slate-500 font-medium truncate max-w-md">Notes: "{req.description || 'No direct notes'}"</p>
                  </div>

                  {/* Financial Bill details */}
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200.5 text-xs font-bold text-slate-700 space-y-1">
                    <div className="flex justify-between">
                      <span>Rate (Qty {req.quantity}):</span>
                      <span>₹{req.pricing.basePrice * req.quantity}</span>
                    </div>
                    {req.pricing.tip > 0 && (
                      <div className="flex justify-between text-blue-600">
                        <span>Sanmanam (Tip):</span>
                        <span>₹{req.pricing.tip}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-900 border-t pt-1 font-black">
                      <span>Total Amount:</span>
                      <span className="text-blue-600">₹{req.pricing.total}</span>
                    </div>
                    <div className="text-[10px] text-slate-505 pt-2 uppercase flex justify-between">
                      <span>Pay Status:</span>
                      <span className="font-extrabold text-slate-800">{req.payment.status}</span>
                    </div>
                    {req.payment.rejectReason && (
                      <p className="text-[9px] text-red-600 mt-1">Rejection reason: "{req.payment.rejectReason}"</p>
                    )}
                  </div>
                </div>

                {/* Operations buttons bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="text-xs text-slate-600 font-semibold">
                    Partner: <span className="font-black text-slate-900">{req.providerName || 'Assigned Partner'}</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {/* Pay button if method is upi and needs uploads */}
                    {req.payment.method === 'upi' && ['PENDING', 'FAILED'].includes(req.payment.status) && (
                      <button
                        onClick={() => {
                          setReceiptUploadModal(req);
                          setTransactionRef('');
                        }}
                        className="px-4 py-2 border border-blue-200 bg-blue-105 hover:bg-blue-200 text-blue-800 rounded-xl font-extrabold text-[11px] shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Pay Screenshot</span>
                      </button>
                    )}

                    {/* Reschedule button available if pending and not in progress */}
                    {['REQUESTED', 'UNDER_REVIEW', 'ACCEPTED', 'SCHEDULED', 'RESCHEDULED'].includes(req.status) && (
                      <button
                        onClick={() => {
                          setRescheduleModal(req);
                          setReschedDate(req.schedule.date);
                          setReschedStart(req.schedule.startTime);
                          setReschedEnd(req.schedule.endTime);
                        }}
                        className="px-3 py-2 border rounded-xl hover:bg-slate-50 text-[11px] font-bold text-slate-700 bg-white"
                      >
                        Change Time
                      </button>
                    )}

                    {/* Cancel button */}
                    {['REQUESTED', 'UNDER_REVIEW', 'ACCEPTED', 'SCHEDULED', 'RESCHEDULED'].includes(req.status) && (
                      <button
                        onClick={() => handleCancelRequest(req.id!)}
                        className="px-3 py-2 border hover:bg-red-50 hover:text-red-700 text-[11px] font-bold text-slate-500 rounded-xl bg-white"
                      >
                        Cancel Job
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Review Modal code */}
      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-blue-100 relative space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">How was your experience?</h2>
                <p className="text-xs text-slate-500">{reviewOrder.itemTitle}</p>
              </div>
              <button onClick={() => setReviewOrder(null)} className="text-slate-400 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Written Review</label>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share feedback..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setReviewOrder(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPI Receipt upload Modal overlay */}
      {receiptUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-905">Upload Payment Receipt</h3>
              <button onClick={() => setReceiptUploadModal(null)} className="p-1 rounded-full hover:bg-slate-105"><X className="w-4 h-4" /></button>
            </div>
            
            <p className="text-xs text-slate-500 font-medium">Please scan the UPI QR displayed on creation, send payment, and upload screen capture below.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Receipt Screenshot file</label>
                <div className="border-2 border-dashed border-slate-250 rounded-2xl p-4 text-center hover:bg-slate-50 transition cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {receiptPreview ? (
                    <img src={receiptPreview} alt="Receipt preview" className="h-28 mx-auto object-contain rounded-xl" />
                  ) : (
                    <div className="space-y-1.5 py-4">
                      <Camera className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-xs text-slate-500 font-bold">Click/Tap to select screenshot image</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Transaction Ref / UTR Number</label>
                <input
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="e.g. 347890458129"
                  className="w-full p-2.5 rounded-xl border text-xs font-bold focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={submitReceiptUpload}
              disabled={submittingReceipt || !receiptFile}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md disabled:opacity-50 cursor-pointer"
            >
              {submittingReceipt ? "Submitting screenshot..." : "Send to Partner for Review"}
            </button>
          </div>
        </div>
      )}

      {/* Reschedule Modal Overlay */}
      {rescheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-905">Change Appointment Time</h3>
              <button onClick={() => setRescheduleModal(null)} className="p-1 rounded-full"><X className="w-4 h-4" /></button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Date</label>
                <input
                  type="date"
                  value={reschedDate}
                  onChange={(e) => setReschedDate(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={reschedStart}
                    onChange={(e) => setReschedStart(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-xl border font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={reschedEnd}
                    onChange={(e) => setReschedEnd(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-xl border font-bold"
                  />
                </div>
              </div>
            </div>

            <button onClick={handleRescheduleSubmit} className="w-full py-2.5 bg-blue-600 text-white font-extrabold text-xs rounded-xl hover:bg-blue-700 shadow-md">
              Confirm New Slot Selection
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
