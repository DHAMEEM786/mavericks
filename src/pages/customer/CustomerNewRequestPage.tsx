import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useToast } from '../../contexts/ToastContext';
import { serviceService } from '../../services/serviceService';
import { productService } from '../../services/productService';
import { userService } from '../../services/userService';
import { requestService, RequestAddress, RequestSchedule, RequestPricing, RequestPayment } from '../../services/requestService';
import { storageService } from '../../services/storageService';
import { ArrowLeft, MapPin, Clock, Camera, Trash2, CreditCard, CheckCircle2, Upload, AlertCircle, RefreshCw } from 'lucide-react';

export const CustomerNewRequestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const providerId = searchParams.get('providerId') || '';
  const serviceId = searchParams.get('serviceId') || '';
  const productId = searchParams.get('productId') || '';
  const type = searchParams.get('type') || 'service'; // 'product' | 'service'

  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [providerUser, setProviderUser] = useState<any>(null);
  const [itemDetails, setItemDetails] = useState<any>(null);

  // Form step
  const [step, setStep] = useState(1); // 1: Info, 2: Uploads, 3: Address & Schedule, 4: Payment, 5: Order Summary

  // Step 1: Customer & Service
  const [custName, setCustName] = useState(user?.name || '');
  const [custPhone, setCustPhone] = useState(user?.phone || '');
  const [custEmail, setCustEmail] = useState(user?.email || '');
  const [custPhoto, setCustPhoto] = useState(user?.photoURL || '');
  
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  // Step 2: Photos Upload
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // Step 3: Location / Address
  const [house, setHouse] = useState('');
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('Tamil Nadu');
  const [pincode, setPincode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lng, setLng] = useState<number | undefined>(undefined);
  const [locating, setLocating] = useState(false);

  // Step 3: Schedule
  const [prefDate, setPrefDate] = useState('');
  const [prefStartTime, setPrefStartTime] = useState('10:00');
  const [prefEndTime, setPrefEndTime] = useState('12:00');
  const [flexible, setFlexible] = useState(false);
  const [duration, setDuration] = useState('2 hours');

  // Step 4: Tip Mode & Payments
  const [tipOption, setTipOption] = useState<'none' | '20' | '50' | '100' | 'custom'>('none');
  const [customTipAmt, setCustomTipAmt] = useState('');
  const [payMethod, setPayMethod] = useState<'online' | 'upi' | 'qr' | 'cash'>('upi');
  
  // Receipt Upload
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState('');
  const [txRef, setTxRef] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  useEffect(() => {
    const loadInit = async () => {
      setLoading(true);
      try {
        if (providerId) {
          const u = await userService.getUserProfile(providerId);
          setProviderUser(u);
        }
        if (type === 'service' && serviceId) {
          const svc = await serviceService.getServices().then(list => list.find(s => s.id === serviceId));
          setItemDetails(svc);
        } else if (type === 'product' && productId) {
          const prod = await productService.getProducts().then(list => list.find(p => p.id === productId));
          setItemDetails(prod);
        }
      } catch (err) {
        console.warn(err);
      } finally {
        setLoading(false);
      }
    };
    loadInit();
  }, [providerId, serviceId, productId, type]);

  // Calculate pricing breakdown
  const unitPrice = itemDetails?.price || 0;
  const subtotal = unitPrice * quantity;
  const additionalCharges = type === 'service' ? 50 : 0; // standard setup / materials
  const deliveryCharge = type === 'product' ? 40 : 25;   // transport/delivery
  const tax = Math.round(subtotal * 0.05); // 5% tax
  const discount = 0;
  
  let tipValue = 0;
  if (tipOption === '20') tipValue = 20;
  else if (tipOption === '50') tipValue = 50;
  else if (tipOption === '100') tipValue = 100;
  else if (tipOption === 'custom') tipValue = Number(customTipAmt) || 0;

  const grandTotal = subtotal + additionalCharges + deliveryCharge + tax + tipValue - discount;

  // Locate current GPS
  const handleGPSLocation = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude);
          setLng(pos.coords.longitude);
          setLocating(false);
          showToast("GPS coordinates acquired!", "success");
        },
        (err) => {
          console.warn("Geolocation permission error:", err);
          // Standard simulated center Salem, TN
          setLat(11.6643);
          setLng(78.1460);
          setLocating(false);
          showToast("Fallback mock coordinates used", "info");
        }
      );
    } else {
      setLocating(false);
      showToast("Geolocation not supported by browser", "info");
    }
  };

  // Add photos
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadingPhotos(true);
      const filesArr = Array.from(e.target.files);
      const uploadedUrls: string[] = [];
      for (const file of filesArr) {
        try {
          const url = await storageService.uploadImage(file, 'service-images');
          uploadedUrls.push(url);
        } catch (err) {
          console.warn(err);
        }
      }
      setPhotos([...photos, ...uploadedUrls]);
      setUploadingPhotos(false);
    }
  };

  // Remove photo
  const handleRemovePhoto = (idx: number) => {
    const updated = [...photos];
    updated.splice(idx, 1);
    setPhotos(updated);
  };

  // Simulated capture camera image
  const handleSimulateCamera = () => {
    // Generates a mock capture image url
    const mockCaptures = [
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&auto=format&fit=crop&q=80", // cleaning problem
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&auto=format&fit=crop&q=80", // repair job
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=400&auto=format&fit=crop&q=80"  // kitchen food photo
    ];
    const item = mockCaptures[Math.floor(Math.random() * mockCaptures.length)];
    setPhotos([...photos, item]);
    showToast("Simulated camera capture successfully!", "success");
  };

  // Receipt capture code
  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setReceiptFile(file);
      setReceiptPreview(URL.createObjectURL(file));
    }
  };

  // Submit Request
  const handleSubmitRequest = async () => {
    setLoading(true);
    try {
      const addressPayload: RequestAddress = {
        house,
        street,
        area,
        city,
        district,
        state,
        pincode,
        landmark,
        latitude: lat,
        longitude: lng
      };

      let startISO = new Date().toISOString();
      let endISO = new Date().toISOString();
      try {
        if (prefDate) {
          const d1 = new Date(`${prefDate}T${prefStartTime || '10:00'}:00`);
          if (!isNaN(d1.getTime())) startISO = d1.toISOString();
          const d2 = new Date(`${prefDate}T${prefEndTime || '12:00'}:00`);
          if (!isNaN(d2.getTime())) endISO = d2.toISOString();
        }
      } catch (e) {
        console.warn("Date ISO conversion fallback used:", e);
      }

      const schedulePayload: RequestSchedule = {
        date: prefDate || new Date().toISOString().split('T')[0],
        startTime: prefStartTime || '10:00',
        endTime: prefEndTime || '12:00',
        startTimestamp: startISO,
        endTimestamp: endISO,
        duration: duration || '2 hours',
        flexible
      };

      const pricingPayload: RequestPricing = {
        basePrice: unitPrice,
        quantity,
        subtotal,
        additionalCharges,
        deliveryCharge,
        tax,
        discount,
        tip: tipValue,
        total: grandTotal
      };

      // Handle custom receipt upload
      let uploadedReceiptUrl = "";
      if (receiptFile) {
        uploadedReceiptUrl = await storageService.uploadImage(receiptFile, 'service-images');
      }

      const initialStatus = payMethod === 'cash' ? 'REQUESTED' : (receiptFile ? 'PAYMENT_PENDING' : 'REQUESTED');
      const pmStatus = payMethod === 'cash' ? 'PENDING' : (receiptFile ? 'RECEIPT_UPLOADED' : 'PENDING');

      const paymentPayload: RequestPayment = {
        method: payMethod,
        status: pmStatus,
        amount: grandTotal,
        receiptUrl: uploadedReceiptUrl || undefined,
        transactionReference: txRef || undefined,
        paidAt: receiptFile ? new Date().toISOString() : undefined
      };

      await requestService.createRequest({
        customerId: user?.uid || 'guest_' + Date.now(),
        customerName: custName || user?.name || 'Customer',
        customerPhone: custPhone || user?.phone || '',
        customerEmail: custEmail || user?.email || '',
        customerPhoto: custPhoto || user?.photoURL || '',
        providerId: providerId || 'provider_default',
        providerName: providerUser?.name || 'Partner',
        serviceId: serviceId || productId || 'svc_custom',
        serviceName: itemDetails?.title || itemDetails?.name || 'Custom Service',
        description: notes || '',
        quantity,
        address: addressPayload,
        schedule: schedulePayload,
        pricing: pricingPayload,
        payment: paymentPayload,
        photos,
        status: initialStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      showToast("Service request created successfully!", "success");
      navigate('/customer/orders');
    } catch(err: any) {
      console.error("Error creating request:", err);
      showToast(`Error creating request: ${err?.message || "Please check required fields."}`, "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading && step === 1) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Preparing Request Booking Form...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-16 font-sans">
      
      {/* Header details */}
      <div className="flex items-center gap-3">
        <button onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)} className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">{t('requestTitle')}</h1>
          <p className="text-xs text-slate-500">Step {step} of 5 • {itemDetails?.title || itemDetails?.name}</p>
        </div>
      </div>

      {/* Progress timeline */}
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className={`h-2 flex-1 rounded-full transition-all duration-300 ${s <= step ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
        ))}
      </div>

      {step === 1 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-base font-extrabold text-slate-800 border-b border-indigo-50 pb-2">📋 {t('customerDetails')} ({t('customerMode')})</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Customer Name</label>
              <input type="text" value={custName} onChange={(e) => setCustName(e.target.value)} className="w-full p-3 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input type="text" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} className="w-full p-3 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input type="email" value={custEmail} onChange={(e) => setCustEmail(e.target.value)} className="w-full p-3 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Profile Image URL</label>
              <input type="text" value={custPhoto} onChange={(e) => setCustPhoto(e.target.value)} className="w-full p-3 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
          </div>

          <h2 className="text-base font-extrabold text-slate-800 border-b border-indigo-50 pb-2 mt-8">🛠️ {t('serviceDetails')}</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
              <div>
                <p className="text-xs font-bold text-blue-700 uppercase tracking-widest">{itemDetails?.category || 'Category'}</p>
                <h3 className="font-extrabold text-sm text-slate-800">{itemDetails?.title || itemDetails?.name}</h3>
                <p className="text-xs text-slate-500">₹{itemDetails?.price} unit cost</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 rounded-full border border-slate-300 font-bold bg-white text-slate-700 flex items-center justify-center">-</button>
                <span className="font-bold text-sm select-none">{quantity}</span>
                <button type="button" onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 rounded-full border border-slate-300 font-bold bg-white text-slate-700 flex items-center justify-center">+</button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Specific requirements / Description</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Bring extra cleaning fluids, or deliver pickles by tomorrow morning..." className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none" />
            </div>
          </div>

          <button onClick={() => setStep(2)} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-md cursor-pointer">
            Next: Upload Photos
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-indigo-50 pb-2">📸 Request Photo Uploads</h2>
            <p className="text-xs text-slate-500">Provide photographs showing the problem area, product model, or references.</p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={handleSimulateCamera} className="px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold rounded-2xl flex items-center gap-2 text-slate-700 shadow-xs cursor-pointer">
              <Camera className="w-4 h-4 text-blue-600" />
              <span>Simulate Camera Capture</span>
            </button>
            <label className="px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold rounded-2xl flex items-center gap-2 cursor-pointer text-slate-700 shadow-xs">
              <Upload className="w-4 h-4 text-blue-600" />
              <span>Upload Local Photo</span>
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
          </div>

          {uploadingPhotos && (
            <p className="text-xs text-gray-500 text-center animate-pulse">Uploading photos securely onto Firebase Storage...</p>
          )}

          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {photos.map((url, idx) => (
                <div key={idx} className="relative h-24 border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <img src={url} alt="Reference details" className="w-full h-full object-cover" />
                  <button onClick={() => handleRemovePhoto(idx)} className="absolute top-1 right-1 p-1 bg-red-100 hover:bg-red-200 text-red-700 rounded-full border border-red-200">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button onClick={() => setStep(3)} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-md cursor-pointer">
            Next: Address & Timing Schedule
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-indigo-50 pb-2">
            <h2 className="text-base font-extrabold text-slate-900">📍 {t('locationDetails')}</h2>
            <button onClick={handleGPSLocation} disabled={locating} className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline cursor-pointer">
              <MapPin className="w-4 h-4 animate-bounce" />
              <span>{locating ? 'Locating...' : 'Use Current GPS Pin'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('addressHouse')} *</label>
              <input type="text" required value={house} onChange={(e) => setHouse(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('addressStreet')} *</label>
              <input type="text" required value={street} onChange={(e) => setStreet(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('addressArea')} *</label>
              <input type="text" required value={area} onChange={(e) => setArea(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('addressCity')} *</label>
              <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('addressDistrict')} *</label>
              <input type="text" required value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('addressPincode')} *</label>
              <input type="text" required value={pincode} onChange={(e) => setPincode(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('addressLandmark')}</label>
              <input type="text" value={landmark} onChange={(e) => setLandmark(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
          </div>

          <h2 className="text-base font-extrabold text-slate-900 border-b border-indigo-50 pb-2 mt-8">⏰ {t('scheduleDetails')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('prefDate')} *</label>
              <input type="date" required value={prefDate} onChange={(e) => setPrefDate(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('expectedDuration')}</label>
              <input type="text" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('prefStart')} *</label>
              <input type="time" required value={prefStartTime} onChange={(e) => setPrefStartTime(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t('prefEnd')} *</label>
              <input type="time" required value={prefEndTime} onChange={(e) => setPrefEndTime(e.target.value)} className="w-full p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            </div>
            <div className="sm:col-span-2 flex items-center gap-2 mt-1">
              <input type="checkbox" id="flexi" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} className="rounded text-blue-600" />
              <label htmlFor="flexi" className="text-xs font-bold text-slate-700">{t('flexibleTiming')}</label>
            </div>
          </div>

          <button onClick={() => {
            if(!house || !street || !area || !city || !pincode || !prefDate) {
              showToast("Please fill all required address/schedule fields marked with *", "info");
              return;
            }
            setStep(4);
          }} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-md cursor-pointer">
            Next: Payment Method & Tips
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          
          {/* Tip widget */}
          <div>
            <h3 className="text-base font-extrabold text-slate-900 border-b border-indigo-50 pb-2 mb-3">💖 {t('tip')}</h3>
            <div className="grid grid-cols-5 gap-2">
              {[
                { id: 'none', label: 'No Tip' },
                { id: '20', label: '₹20' },
                { id: '50', label: '₹50' },
                { id: '100', label: '₹100' },
                { id: 'custom', label: 'Custom' }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setTipOption(opt.id as any)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                    tipOption === opt.id 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs' 
                    : 'bg-white border-slate-250 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {tipOption === 'custom' && (
              <div className="mt-3">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wide">{t('customTip')}</label>
                <input
                  type="number"
                  placeholder="₹ Amount"
                  value={customTipAmt}
                  onChange={(e) => setCustomTipAmt(e.target.value)}
                  className="w-full p-2 rounded-xl border border-slate-250 focus:outline-none focus:ring-1 focus:ring-blue-600 text-xs font-semibold"
                />
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          <div>
            <h3 className="text-base font-extrabold text-slate-900 border-b border-indigo-50 pb-2 mb-3">💳 {t('paymentMethod')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'upi', label: 'Scan & Pay UPI', icon: CreditCard },
                { id: 'cash', label: 'Cash on Delivery (COD)', icon: AlertCircle }
              ].map(method => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setPayMethod(method.id as any)}
                    className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                      payMethod === method.id 
                      ? 'bg-blue-50/50 border-blue-600 text-blue-700 ring-2 ring-blue-100 shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-blue-600" />
                    <span className="font-extrabold text-xs">{method.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* QR Payment visual guide */}
          {payMethod === 'upi' && (
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-6 border border-slate-200 space-y-4">
              <p className="text-xs font-semibold text-slate-700 text-center">📱 {t('qrScanPay')} (₹{grandTotal})</p>
              
              <div className="bg-white p-3 rounded-2xl border border-slate-200 max-w-[170px] mx-auto shadow-xs">
                {/* Beautiful Mock QR Code styling */}
                <div className="w-[146px] h-[146px] bg-slate-100 flex flex-col justify-between items-center p-3 border-2 border-dashed border-blue-200 rounded-xl relative">
                  <div className="w-4 h-4 border-t-2 border-l-2 border-blue-600 absolute top-2 left-2"></div>
                  <div className="w-4 h-4 border-t-2 border-r-2 border-blue-600 absolute top-2 right-2"></div>
                  <div className="w-4 h-4 border-b-2 border-l-2 border-blue-600 absolute bottom-2 left-2"></div>
                  <div className="w-4 h-4 border-b-2 border-r-2 border-blue-600 absolute bottom-2 right-2"></div>
                  
                  <div className="w-full text-center space-y-1 my-auto">
                    <p className="text-[10px] font-black text-blue-600 tracking-wider">UPI SCAN PAY</p>
                    <p className="text-[8px] text-slate-400 font-bold">silverhands@ybl</p>
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mx-auto text-blue-800 font-black text-xs">₹</div>
                  </div>
                </div>
              </div>

              {/* Receipt screenshot uploader */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 text-center">{t('uploadReceipt')}</label>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <input type="file" accept="image/*" onChange={handleReceiptChange} className="hidden" id="receipt-inp" />
                  <label htmlFor="receipt-inp" className="px-4 py-2 border border-slate-250 bg-white hover:bg-slate-50 rounded-xl text-xs font-extrabold text-slate-700 flex items-center justify-center gap-1.5 shadow-xs cursor-pointer">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>Select Screenshot</span>
                  </label>
                  <input
                    type="text"
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    placeholder="Enter Transaction Ref / UTR #"
                    className="p-2 border border-slate-250 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-600 flex-1 max-w-[200px]"
                  />
                </div>

                {receiptPreview && (
                  <div className="mt-2 text-center relative max-w-[120px] mx-auto rounded-xl border overflow-hidden">
                    <img src={receiptPreview} alt="Receipt Preview" className="h-16 w-full object-cover" />
                    <button type="button" onClick={() => { setReceiptFile(null); setReceiptPreview(''); }} className="absolute inset-0 bg-black/40 hover:bg-black/60 text-white font-bold text-[8px] flex items-center justify-center">Remove</button>
                  </div>
                )}
              </div>
            </div>
          )}

          <button onClick={() => {
            if (payMethod === 'upi' && !receiptFile) {
              showToast("Please upload a payment receipt screenshot for UPI booking verification.", "info");
              return;
            }
            setStep(5);
          }} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-md cursor-pointer">
            Next: Review Order Summary
          </button>
        </div>
      )}

      {step === 5 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="text-center">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-indigo-50 pb-2">📋 Service Booking Order Summary</h2>
            <p className="text-[11px] text-slate-500 font-semibold mt-1">Review your details carefully before submitting booking</p>
          </div>

          <div className="space-y-4 text-xs font-semibold text-slate-700 divide-y divide-slate-100">
            {/* Customer Details info */}
            <div className="py-2 space-y-1">
              <p className="font-bold text-slate-500 uppercase tracking-widest text-[9px] mb-2">Customer & Details</p>
              <p>Name: <span className="text-slate-900 font-bold">{custName}</span></p>
              <p>Phone: <span className="text-slate-900 font-bold">{custPhone}</span></p>
              <p>Requested of Partner: <span className="text-slate-900 font-bold">{providerUser?.name || 'Assigned'}</span></p>
            </div>

            {/* Service & Quantity info */}
            <div className="py-3 space-y-1">
              <p className="font-bold text-slate-500 uppercase tracking-widest text-[9px] mb-2">Service Ordered</p>
              <p>Service: <span className="text-slate-900 font-bold">{itemDetails?.title || itemDetails?.name}</span></p>
              <p>Quantity: <span className="text-slate-900 font-bold">{quantity}</span></p>
              {notes && <p>Requirements: <span className="text-slate-900 italic font-medium">"{notes}"</span></p>}
            </div>

            {/* Address info */}
            <div className="py-3 space-y-1">
              <p className="font-bold text-slate-500 uppercase tracking-widest text-[9px] mb-2">Complete Address</p>
              <p className="text-slate-950 font-bold leading-normal">
                {house}, {street}, {area}, {city}, {district}, - {pincode}
              </p>
              {landmark && <p>Landmark: <span className="text-slate-900">{landmark}</span></p>}
            </div>

            {/* Schedule details */}
            <div className="py-3 space-y-1">
              <p className="font-bold text-slate-500 uppercase tracking-widest text-[9px] mb-2">Timing Schedule</p>
              <p>Date: <span className="text-slate-900 font-bold">{prefDate}</span></p>
              <p>Time Slots: <span className="text-slate-900 font-bold">{prefStartTime} - {prefEndTime}</span></p>
              <p>Expected duration: <span className="text-slate-900 font-bold">{duration}</span></p>
            </div>

            {/* Payment Summary */}
            <div className="py-3 space-y-1.5">
              <p className="font-bold text-slate-500 uppercase tracking-widest text-[9px] mb-2">{t('paymentSummary')}</p>
              <div className="flex justify-between">
                <span>Base Charge:</span>
                <span>₹{unitPrice} × {quantity}</span>
              </div>
              {additionalCharges > 0 && (
                <div className="flex justify-between">
                  <span>Additional Charges:</span>
                  <span>₹{additionalCharges}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery/Service Fee:</span>
                <span>₹{deliveryCharge}</span>
              </div>
              <div className="flex justify-between">
                <span>GST Tax:</span>
                <span>₹{tax}</span>
              </div>
              {tipValue > 0 && (
                <div className="flex justify-between text-blue-600 font-bold">
                  <span>Tip (Sanmanam):</span>
                  <span>₹{tipValue}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-1 text-sm font-extrabold text-slate-900">
                <span>{t('grandTotal')}:</span>
                <span className="text-blue-600">₹{grandTotal}</span>
              </div>
              <div className="flex justify-between text-[10px] pt-1">
                <span>Payment Method:</span>
                <span className="uppercase text-slate-900 font-extrabold">{payMethod}</span>
              </div>
            </div>
          </div>

          <button onClick={handleSubmitRequest} className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer">
            ✨ {t('confirmRequest')} (₹{grandTotal})
          </button>
        </div>
      )}

    </div>
  );
};
