import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useToast } from '../../contexts/ToastContext';
import { requestService, ServiceRequest, RequestStatus } from '../../services/requestService';
import { ArrowLeft, MapPin, Clock, Calendar, Volume2, ShieldCheck, Check, X, RefreshCw, ZoomIn, Info } from 'lucide-react';

export const RequestOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const requestId = id || "";

  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdownText, setCountdownText] = useState('');
  const [readingAloud, setReadingAloud] = useState(false);

  // Verification dialog overlays
  const [photoVerifyStatus, setPhotoVerifyStatus] = useState<'verified' | 'unclear' | 'required_more'>('verified');
  const [photoVerifyNotes, setPhotoVerifyNotes] = useState('');
  const [verifyingPhotosModal, setVerifyingPhotosModal] = useState(false);

  // Payment receipt verify overlays
  const [verifyingPaymentModal, setVerifyingPaymentModal] = useState(false);
  const [paymentRejectReason, setPaymentRejectReason] = useState('');

  // Reschedule overlays
  const [rescheduleModal, setRescheduleModal] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('10:00');
  const [newEnd, setNewEnd] = useState('12:00');
  
  // Full-screen Image viewer modal
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);

  const loadRequest = async () => {
    setLoading(true);
    const item = await requestService.getRequestById(requestId);
    if (item) {
      setRequest(item);
      setNewDate(item.schedule.date);
      setNewStart(item.schedule.startTime);
      setNewEnd(item.schedule.endTime);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRequest();
  }, [requestId]);

  // Countdown timer hook
  useEffect(() => {
    if (!request) return;
    const interval = setInterval(() => {
      const targetTime = new Date(request.schedule.startTimestamp).getTime();
      const now = new Date().getTime();
      const diff = targetTime - now;

      if (diff > 0) {
        const hrs = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        setCountdownText(`Starts in: ${hrs}h ${mins}m ${secs}s`);
      } else {
        // elapsed
        const elapsed = Math.abs(diff);
        const hrs = Math.floor(elapsed / (1000 * 60 * 60));
        const mins = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60));
        setCountdownText(`Ongoing / Overdue: ${hrs}h ${mins}m ago`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [request]);

  // Audio Speech Reader using Web Speech Synthesis API
  const handleSpeechReader = () => {
    if (!request) return;
    if (readingAloud) {
      window.speechSynthesis.cancel();
      setReadingAloud(false);
      return;
    }

    setReadingAloud(true);
    
    // Choose appropriate voice or sentence formatting matching user preferredLanguage
    let text = "";
    if (language === 'ta') {
      text = `புதிய வேலை வாய்ப்பு! வாடிக்கையாளர் பெயர் ${request.customerName}. சேவை: ${request.serviceName}. முகவரி: ${request.address.house}, ${request.address.street}, ${request.address.city}. மொத்த தொகை ரூபாய் ${request.pricing.total}. நியமிக்கப்பட்ட நேரம்: ${request.schedule.date} காலை ${request.schedule.startTime}.`;
    } else if (language === 'hi') {
      text = `नया काम का अवसर! ग्राहक का नाम ${request.customerName} है। सेवा है ${request.serviceName}। पता: ${request.address.house}, ${request.address.street}, ${request.address.city} है। कुल राशि है ${request.pricing.total} रुपये। नियत तिथि ${request.schedule.date} है।`;
    } else {
      text = `New job opportunity! Customer name is ${request.customerName}. Service requested is ${request.serviceName}. Address is ${request.address.house}, ${request.address.street}, ${request.address.city}. Total payment is ${request.pricing.total} Rupees. Appointment time is ${request.schedule.date} at ${request.schedule.startTime}.`;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    // Attempt language tag translation speech map
    utterance.lang = language === 'ta' ? 'ta-IN' : (language === 'hi' ? 'hi-IN' : 'en-US');
    
    utterance.onend = () => {
      setReadingAloud(false);
    };

    utterance.onerror = () => {
      setReadingAloud(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleUpdateStatus = async (status: RequestStatus) => {
    try {
      await requestService.updateRequestStatus(requestId, status);
      showToast(`Request is now: ${status}`, "success");
      loadRequest();
    } catch(e) {
      showToast("Error updating status.", "error");
    }
  };

  // Reject / Decline handler
  const handleRejectRequest = async () => {
    const reason = prompt("Describe reason for rejecting / declining this request:");
    if (reason === null) return; // cancelled prompt
    try {
      await requestService.updateRequestStatus(requestId, 'REJECTED', { rejectReason: reason || 'Provider busy' });
      showToast("Request rejected.", "info");
      navigate('/provider/dashboard');
    } catch(e) {
      showToast("Error rejecting request.", "error");
    }
  };

  // Photo Verification submit
  const handlePhotoVerifySubmit = async () => {
    try {
      await requestService.verifyPhotos(requestId, photoVerifyStatus, photoVerifyNotes);
      showToast("Submitted photo verification feedback!", "success");
      setVerifyingPhotosModal(false);
      loadRequest();
    } catch (e) {
      showToast("Error verifying photos", "error");
    }
  };

  // Verify Receipt submit
  const handleVerifyReceipt = async (action: 'VERIFIED' | 'FAILED') => {
    try {
      await requestService.verifyPaymentReceipt(requestId, action, action === 'FAILED' ? paymentRejectReason : undefined);
      showToast(action === 'VERIFIED' ? "Payment receipt verified!" : "Receipt rejected.", "success");
      setVerifyingPaymentModal(false);
      loadRequest();
    } catch (e) {
      showToast("Error verifying receipt.", "error");
    }
  };

  // Schedule submit
  const handleRescheduleSubmit = async () => {
    try {
      const startISO = new Date(`${newDate}T${newStart}:00`).toISOString();
      const endISO = new Date(`${newDate}T${newEnd}:00`).toISOString();
      
      await requestService.rescheduleRequest(requestId, {
        date: newDate,
        startTime: newStart,
        endTime: newEnd,
        startTimestamp: startISO,
        endTimestamp: endISO,
        duration: request?.schedule.duration || "2 hours",
        flexible: request?.schedule.flexible || false
      });

      showToast("Rescheduled request appointment!", "success");
      setRescheduleModal(false);
      loadRequest();
    } catch (e) {
      showToast("Error updating schedule", "error");
    }
  };

  // Cash payment confirmation
  const handleConfirmCashPay = async () => {
    if (!window.confirm("Verify Cash Payment received from client in person?")) return;
    try {
      await requestService.markCashReceived(requestId, request?.pricing.total || 0);
      showToast("Cash payment verified! Order completed.", "success");
      loadRequest();
    } catch(e) {}
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Loading request billing details...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center">
        <p className="text-sm font-bold text-slate-600">Request not found or has been completed.</p>
        <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 border rounded-xl bg-white">Go Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16 font-sans">
      
      {/* Top Breadcrumb toolbar */}
      <div className="flex items-center justify-between border-b pb-4 gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white border border-slate-205 text-slate-700 hover:bg-slate-50 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-black uppercase text-slate-700">Status: {request.status}</span>
            <h1 className="text-base font-extrabold text-slate-900 mt-1 truncate max-w-[200px] sm:max-w-none">{request.serviceName}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio Speech Reader button */}
          <button
            onClick={handleSpeechReader}
            className={`px-4 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
              readingAloud 
                ? 'bg-blue-600 border-blue-600 text-white animate-pulse' 
                : 'bg-white border-slate-205 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{readingAloud ? 'Mute Audio Reading' : 'Speak Out Details'}</span>
          </button>
        </div>
      </div>

      {/* Live Countdown widget */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-3xl p-5 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">Appointment Timer</span>
          <p className="text-lg font-black">{countdownText}</p>
        </div>
        
        {/* State control items based on current status */}
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {request.status === 'REQUESTED' && (
            <>
              <button onClick={() => handleUpdateStatus('ACCEPTED')} className="flex-1 sm:flex-none px-4 py-2 bg-white text-blue-700 font-extrabold text-xs rounded-xl shadow-xs hover:bg-blue-50 transition-colors cursor-pointer">
                Accept Job
              </button>
              <button onClick={handleRejectRequest} className="flex-1 sm:flex-none px-4 py-2 bg-red-600 text-white font-extrabold text-xs rounded-xl shadow-xs hover:bg-red-700 transition-colors cursor-pointer">
                Reject / Decline
              </button>
            </>
          )}

          {['ACCEPTED', 'SCHEDULED', 'RESCHEDULED'].includes(request.status) && (
            <button onClick={() => handleUpdateStatus('ON_THE_WAY')} className="w-full sm:w-auto px-4 py-2.5 bg-green-600 text-white font-extrabold text-xs rounded-xl shadow-xs hover:bg-green-700 cursor-pointer">
              Mark: On The Way
            </button>
          )}

          {request.status === 'ON_THE_WAY' && (
            <button onClick={() => handleUpdateStatus('ARRIVED')} className="w-full sm:w-auto px-4 py-2.5 bg-green-600 text-white font-extrabold text-xs rounded-xl shadow-xs hover:bg-green-700 cursor-pointer">
              Mark: Arrived at Location
            </button>
          )}

          {request.status === 'ARRIVED' && (
            <button onClick={() => handleUpdateStatus('IN_PROGRESS')} className="w-full sm:w-auto px-4 py-2.5 bg-green-600 text-white font-extrabold text-xs rounded-xl shadow-xs hover:bg-green-700 cursor-pointer">
              Start Work (In Progress)
            </button>
          )}

          {request.status === 'IN_PROGRESS' && (
            <button onClick={() => handleUpdateStatus('COMPLETED')} className="w-full sm:w-auto px-4 py-2.5 bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-xs hover:bg-blue-600 cursor-pointer">
              Complete Service Work
            </button>
          )}

          {request.status === 'COMPLETED' && (
            <span className="text-xs font-bold text-amber-200 mt-1">Awaiting client payment receipt upload/verification</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Details block */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Customer Metadata Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-205 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b pb-2">👤 Client Information</h3>
            <div className="flex items-center gap-4">
              <img
                src={request.customerPhoto || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                alt={request.customerName}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-100 shadow-xs"
              />
              <div className="space-y-1">
                <h4 className="font-black text-sm text-slate-850">{request.customerName}</h4>
                <p className="text-xs text-slate-500 font-semibold">{request.customerPhone || 'Phone hidden'}</p>
                <p className="text-xs text-slate-550 font-medium">{request.customerEmail || 'No email'}</p>
              </div>
            </div>
            {request.customerNotes && (
              <p className="text-xs font-medium text-slate-650 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-850">Client Notes:</span> "{request.customerNotes}"
              </p>
            )}
          </div>

          {/* Job Details Address GPS */}
          <div className="bg-white rounded-3xl p-5 border border-slate-210 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b pb-2">📍 Location & GPS</h3>
            <div className="space-y-2 text-xs font-semibold text-slate-700">
              <p className="text-slate-900 font-bold leading-normal text-sm">
                Address: {request.address.house}, {request.address.street}, {request.address.area}, {request.address.city}, {request.address.district} - {request.address.pincode}
              </p>
              {request.address.landmark && (
                <p>Landmark: <span className="text-slate-900">{request.address.landmark}</span></p>
              )}
              {request.address.latitude && request.address.longitude && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center text-[10px] text-slate-500">
                  <span>GPS: {request.address.latitude.toFixed(4)}, {request.address.longitude.toFixed(4)}</span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${request.address.latitude},${request.address.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 bg-white border border-slate-250 rounded-lg text-blue-600 font-black hover:bg-slate-105"
                  >
                    Open Google Maps
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Photos Uploads Visual Verification gallery */}
          <div className="bg-white rounded-3xl p-5 border border-slate-210 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">📸 Attached Work Photos</h3>
              {request.photoVerification && (
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                  request.photoVerification === 'verified' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  Photos: {request.photoVerification}
                </span>
              )}
            </div>

            {request.photos.length === 0 ? (
              <p className="text-xs text-slate-400 font-medium py-2">No photos uploaded by client for this booking.</p>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {request.photos.map((url, idx) => (
                  <div key={idx} className="relative group h-24 border rounded-2xl overflow-hidden cursor-pointer shadow-xs bg-slate-50" onClick={() => setSelectedPhotoUrl(url)}>
                    <img src={url} alt="Attached review Details" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <ZoomIn className="w-5 h-5 text-white" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setVerifyingPhotosModal(true)}
              className="w-full py-2 border border-slate-250 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-extrabold text-slate-700 transition"
            >
              Verify Visual Cleanliness / Photo Quality
            </button>
          </div>
        </div>

        {/* Sidebar Info cards */}
        <div className="space-y-6">
          
          {/* Appointment Schedule card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-210 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b pb-2">⏰ Appointment Time</h3>
            <div className="space-y-2 text-xs font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-450" />
                <span>Date: <span className="text-slate-900 font-bold">{request.schedule.date}</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-450" />
                <span>Slot: <span className="text-slate-900 font-bold">{request.schedule.startTime} - {request.schedule.endTime}</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-slate-450" />
                <span>Duration: <span className="text-slate-900 font-bold">{request.schedule.duration}</span></span>
              </div>
            </div>
            
            <button
              onClick={() => setRescheduleModal(true)}
              className="w-full py-2 bg-white hover:bg-slate-50 text-blue-600 border border-blue-200 hover:border-blue-450 rounded-xl text-xs font-extrabold shadow-sm transition"
            >
              Reschedule Timing
            </button>
          </div>

          {/* Pricing Billing Receipt Breakdown card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-210 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b pb-2">💳 Payment & Bill</h3>
            <div className="space-y-2 text-xs font-semibold text-slate-750">
              <div className="flex justify-between">
                <span>Base (x{request.quantity}):</span>
                <span>₹{request.pricing.basePrice * request.quantity}</span>
              </div>
              {request.pricing.additionalCharges > 0 && (
                <div className="flex justify-between">
                  <span>Additional Charges:</span>
                  <span>₹{request.pricing.additionalCharges}</span>
                </div>
              )}
              {request.pricing.deliveryCharge > 0 && (
                <div className="flex justify-between">
                  <span>Transport/Service fee:</span>
                  <span>₹{request.pricing.deliveryCharge}</span>
                </div>
              )}
              {request.pricing.tax > 0 && (
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>₹{request.pricing.tax}</span>
                </div>
              )}
              {request.pricing.tip > 0 && (
                <div className="flex justify-between text-blue-600 font-bold">
                  <span>Tip (Sanmanam):</span>
                  <span>₹{request.pricing.tip}</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-1 font-black text-slate-900 text-sm">
                <span>Total Charge:</span>
                <span className="text-blue-600">₹{request.pricing.total}</span>
              </div>
              
              <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 mt-2 text-[10px] space-y-1">
                <p>Status: <span className="font-extrabold text-slate-800 uppercase">{request.payment.status}</span></p>
                <p>Method: <span className="font-extrabold text-slate-800 uppercase">{request.payment.method}</span></p>
                {request.payment.transactionReference && (
                  <p className="truncate">Ref / UTR: <span className="font-bold text-slate-800">{request.payment.transactionReference}</span></p>
                )}
              </div>
            </div>

            {request.payment.method === 'upi' && request.payment.receiptUrl && (
              <div className="space-y-2 pt-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">UPI Receipt Uploaded</p>
                <div className="h-28 border border-slate-205 rounded-xl overflow-hidden shadow-xs cursor-pointer bg-slate-50" onClick={() => setSelectedPhotoUrl(request.payment.receiptUrl!)}>
                  <img src={request.payment.receiptUrl} alt="UPI Payment reference receipt" className="w-full h-full object-cover" />
                </div>
                {request.payment.status === 'RECEIPT_UPLOADED' && (
                  <button onClick={() => setVerifyingPaymentModal(true)} className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 text-white font-black text-xs rounded-xl shadow-xs">
                    Verify Receipt & Accept Pay
                  </button>
                )}
              </div>
            )}

            {request.payment.method === 'cash' && request.status === 'COMPLETED' && (
              <button onClick={handleConfirmCashPay} className="w-full py-2 bg-green-600 hover:bg-green-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition">
                Confirm Cash Collected
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modals & Dialogs markup */}
      
      {/* 1. Zoom Photo Modal */}
      {selectedPhotoUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-3 max-w-xl w-full relative">
            <button onClick={() => setSelectedPhotoUrl(null)} className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200">
              <X className="w-4 h-4 text-slate-700" />
            </button>
            <div className="rounded-2xl overflow-hidden max-h-[80vh]">
              <img src={selectedPhotoUrl} alt="Detail Zoom inspect" className="w-full h-auto object-contain mx-auto" />
            </div>
          </div>
        </div>
      )}

      {/* 2. Photo Verification Form Modal */}
      {verifyingPhotosModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-xl border">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-900">Verify Job Photos</h3>
              <button onClick={() => setVerifyingPhotosModal(false)} className="p-1 rounded-full hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">Photo Condition status</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'verified', label: 'Verified Clean' },
                  { id: 'unclear', label: 'Unclear Photo' },
                  { id: 'required_more', label: 'Need More Photos' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setPhotoVerifyStatus(opt.id as any)}
                    className={`p-2.5 rounded-xl border text-[10px] font-bold text-center ${
                      photoVerifyStatus === opt.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Feedback message for customer</label>
                <textarea
                  rows={3}
                  value={photoVerifyNotes}
                  onChange={(e) => setPhotoVerifyNotes(e.target.value)}
                  placeholder="e.g. Please take close-up photos of the pipe leak so that I can bring correct tool set size..."
                  className="w-full p-2.5 text-xs rounded-xl border focus:outline-none focus:ring-1 resize-none"
                />
              </div>
            </div>

            <button onClick={handlePhotoVerifySubmit} className="w-full py-2.5 bg-blue-600 text-white font-extrabold text-xs rounded-xl hover:bg-blue-700 shadow-md">
              Submit Review
            </button>
          </div>
        </div>
      )}

      {/* 3. Payment Verify Form Modal */}
      {verifyingPaymentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-xl border">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-900">Verify Payment Screenshot</h3>
              <button onClick={() => setVerifyingPaymentModal(false)} className="p-1 rounded-full hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            
            <p className="text-xs text-slate-500 font-medium">Verify the payment transaction in your bank portal before confirming.</p>

            <div className="flex gap-2">
              <button onClick={() => handleVerifyReceipt('VERIFIED')} className="flex-1 py-3 bg-green-600 text-white hover:bg-green-700 font-black text-xs rounded-xl shadow-xs">
                Confirm Verified Pay
              </button>
              <button onClick={() => handleVerifyReceipt('FAILED')} disabled={!paymentRejectReason.trim()} className="flex-1 py-3 bg-red-650 text-white hover:bg-red-750 font-black text-xs rounded-xl shadow-xs disabled:opacity-50">
                Reject Receipt
              </button>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Rejection reason (req for Reject)</label>
              <input
                type="text"
                value={paymentRejectReason}
                onChange={(e) => setPaymentRejectReason(e.target.value)}
                placeholder="e.g. Transaction Ref number mismatch, or incomplete receipt screenshot..."
                className="w-full p-2 rounded-xl border text-xs font-semibold focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. Reschedule Form Modal */}
      {rescheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-xl border">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-900">Reschedule Appointment Time</h3>
              <button onClick={() => setRescheduleModal(false)} className="p-1 rounded-full hover:bg-slate-100"><X className="w-4 h-4" /></button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Date</label>
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                  <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                  <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border" />
                </div>
              </div>
            </div>

            <button onClick={handleRescheduleSubmit} className="w-full py-2.5 bg-blue-600 text-white font-extrabold text-xs rounded-xl hover:bg-blue-700 shadow-md">
              Confirm Reschedule
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
