import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { requestService, ServiceRequest } from '../../services/requestService';
import { Search, MapPin, Clock, Calendar, CheckSquare, ChevronRight, MessageSquare, Plus } from 'lucide-react';

export const ProviderRequestsInboxPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'new' | 'active' | 'completed' | 'history'>('new');
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    if (!user?.uid) return;
    setLoading(true);
    
    // Subscribe to real-time incoming requests
    const unsubscribe = requestService.listenIncomingRequests(user.uid, (list) => {
      setRequests(list);
      setLoading(false);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [user?.uid]);

  // Tab Filtering logic
  const filteredRequests = requests.filter((req) => {
    // Status tabs logic
    const statusMatchesTab = () => {
      switch (activeTab) {
        case 'new':
          return req.status === 'REQUESTED' || req.status === 'UNDER_REVIEW';
        case 'active':
          return ['ACCEPTED', 'SCHEDULED', 'RESCHEDULED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS', 'PAYMENT_PENDING'].includes(req.status);
        case 'completed':
          return req.status === 'COMPLETED' || req.status === 'PAYMENT_CONFIRMED' || req.status === 'CLOSED';
        case 'history':
          return req.status === 'REJECTED' || req.status === 'CANCELLED' || req.status === 'PAYMENT_FAILED';
        default:
          return true;
      }
    };

    if (!statusMatchesTab()) return false;

    // Search query matches
    if (!filterQuery.trim()) return true;
    const q = filterQuery.toLowerCase();
    return (
      req.customerName.toLowerCase().includes(q) ||
      req.serviceName.toLowerCase().includes(q) ||
      (req.address.city || '').toLowerCase().includes(q) ||
      (req.address.area || '').toLowerCase().includes(q)
    );
  });

  const getStatusBadgeStyles = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return 'bg-blue-105 border-blue-200 text-blue-800';
      case 'UNDER_REVIEW':
        return 'bg-amber-105 border-amber-205 text-amber-800';
      case 'ACCEPTED':
      case 'SCHEDULED':
      case 'RESCHEDULED':
        return 'bg-indigo-50 border-indigo-200 text-indigo-800';
      case 'ON_THE_WAY':
      case 'ARRIVED':
      case 'IN_PROGRESS':
        return 'bg-purple-50 border-purple-200 text-purple-800';
      case 'COMPLETED':
      case 'PAYMENT_CONFIRMED':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'CLOSED':
        return 'bg-slate-100 border-slate-200 text-slate-700';
      case 'REJECTED':
      case 'CANCELLED':
      case 'PAYMENT_FAILED':
      default:
        return 'bg-red-50 border-red-200 text-red-800';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16 font-sans">
      
      {/* Title & stats header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('opportunitiesTitle')}</h1>
          <p className="text-xs text-slate-500">Manage client service bookings, accept requests, verify payments and keep up schedule</p>
        </div>
      </div>

      {/* Tabs list controls */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto">
        {[
          { id: 'new', label: 'New Requests', count: requests.filter(r => r.status === 'REQUESTED' || r.status === 'UNDER_REVIEW').length },
          { id: 'active', label: 'Ongoing & Scheduled', count: requests.filter(r => ['ACCEPTED', 'SCHEDULED', 'RESCHEDULED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS', 'PAYMENT_PENDING'].includes(r.status)).length },
          { id: 'completed', label: 'Completed Jobs', count: requests.filter(r => r.status === 'COMPLETED' || r.status === 'PAYMENT_CONFIRMED' || r.status === 'CLOSED').length },
          { id: 'history', label: 'Canceled / Discarded', count: requests.filter(r => r.status === 'REJECTED' || r.status === 'CANCELLED' || r.status === 'PAYMENT_FAILED').length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3 border-b-2 font-bold text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === tab.id 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-650'
              }`}>{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Search Input bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Filter requests by client name, city or service type..."
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-250 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-slate-400"
        />
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
      </div>

      {/* Requests Lists grid */}
      {loading ? (
        <p className="text-xs text-slate-500 py-6 text-center animate-pulse">Loading incoming service opportunities...</p>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 space-y-3 shadow-xs">
          <CheckSquare className="w-10 h-10 text-slate-350 mx-auto" />
          <h3 className="font-extrabold text-sm text-slate-800">No requests found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">There are no records matching the status or filters specified.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              onClick={() => navigate(`/provider/requests/${req.id}`)}
              className="bg-white rounded-3xl p-5 border border-slate-200 hover:border-blue-500 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                {/* Header status */}
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black ${getStatusBadgeStyles(req.status)}`}>
                    {req.status}
                  </span>
                  <span className="text-xs font-bold text-slate-400">{new Date(req.createdAt).toLocaleDateString()}</span>
                </div>

                {/* Details */}
                <h3 className="font-extrabold text-slate-900 text-sm truncate">{req.serviceName}</h3>
                
                <div className="flex items-center gap-3 mt-3">
                  <img
                    src={req.customerPhoto || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80"}
                    alt={req.customerName}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-100"
                  />
                  <div>
                    <h4 className="font-black text-xs text-slate-850">{req.customerName}</h4>
                    <p className="text-[10px] text-slate-400 font-semibold">{req.customerPhone || 'No phone'}</p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{req.address.house}, {req.address.street}, {req.address.city}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{req.schedule.date} @ {req.schedule.startTime} - {req.schedule.endTime}</span>
                  </div>
                </div>

                {/* Attached Customer Work Photos Preview */}
                {req.photos && req.photos.length > 0 ? (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <span>📸 Client Photos ({req.photos.length})</span>
                      <span className="text-blue-600 font-black">Verify Needed</span>
                    </div>
                    <div className="flex gap-2 overflow-x-auto py-1">
                      {req.photos.map((photoUrl, pIdx) => (
                        <div key={pIdx} className="w-14 h-14 rounded-xl border border-slate-200 overflow-hidden flex-shrink-0 bg-slate-50">
                          <img src={photoUrl} alt="Attached work" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 text-[10px] text-slate-400 font-medium italic">
                    No customer work photos attached
                  </div>
                )}
              </div>

              {/* Price & action block */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Total Bill</p>
                  <p className="text-sm font-black text-blue-600">₹{req.pricing.total}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  {req.status === 'REQUESTED' && (
                    <>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await requestService.updateRequestStatus(req.id, 'ACCEPTED');
                          window.location.reload();
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-extrabold text-xs shadow-xs transition"
                      >
                        Accept
                      </button>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          const r = prompt("Reason for rejection:");
                          if (r !== null) {
                            await requestService.updateRequestStatus(req.id, 'REJECTED', { rejectReason: r });
                            window.location.reload();
                          }
                        }}
                        className="px-2.5 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-xl font-bold text-xs transition"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <div className="flex items-center gap-1 text-xs text-slate-600 font-extrabold hover:text-blue-600">
                    <span>Inspect</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
