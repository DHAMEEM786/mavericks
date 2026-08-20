import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { matchingService } from '../../services/matchingService';
import { useToast } from '../../contexts/ToastContext';
import { orderService } from '../../services/orderService';
import { useAuth } from '../../contexts/AuthContext';
import { Search, Sparkles, Star, MapPin, CheckCircle2, ShoppingBag, ArrowRight } from 'lucide-react';

export const CustomerSearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';

  const [query, setQuery] = useState(initialQuery);
  const [searchResult, setSearchResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSearch = async (queryText: string) => {
    setLoading(true);
    const result = await matchingService.searchProvidersAndProducts(queryText);
    setSearchResult(result);
    setLoading(false);
  };

  useEffect(() => {
    handleSearch(query);
  }, []);

  const handleQuickBookProduct = async (product: any) => {
    if (!user) {
      showToast('Please sign in to place an order', 'info');
      navigate('/login');
      return;
    }
    try {
      await orderService.createOrder({
        customerId: user.uid,
        customerName: user.name || "Customer",
        providerId: product.providerId,
        providerName: product.providerName || "Provider",
        productId: product.id,
        itemTitle: product.name,
        type: "product",
        amount: product.price,
        status: "pending",
        bookingDate: new Date().toISOString().split('T')[0]
      });

      showToast(`Order for "${product.name}" created! Provider notified.`, 'success');
      navigate('/customer/orders');
    } catch (err: any) {
      showToast('Error creating order', 'error');
    }
  };

  const handleQuickBookService = async (service: any) => {
    if (!user) {
      showToast('Please sign in to book a service', 'info');
      navigate('/login');
      return;
    }
    try {
      await orderService.createOrder({
        customerId: user.uid,
        customerName: user.name || "Customer",
        providerId: service.providerId,
        providerName: service.providerName || "Provider",
        serviceId: service.id,
        itemTitle: service.title,
        type: "service",
        amount: service.price,
        status: "pending",
        bookingDate: new Date().toISOString().split('T')[0]
      });

      showToast(`Booking request for "${service.title}" sent!`, 'success');
      navigate('/customer/orders');
    } catch (err: any) {
      showToast('Error creating booking', 'error');
    }
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Search Input Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch(query);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Describe what you need in natural language..."
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-md flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>AI Search</span>
          </button>
        </form>

        {/* Hackathon Preset Queries */}
        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-slate-500">
          <span className="font-bold">Preset Searches:</span>
          <button
            onClick={() => {
              const q = "I need someone who can teach Tamil to my child near Salem";
              setQuery(q);
              handleSearch(q);
            }}
            className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100"
          >
            "Tamil tutor near Salem"
          </button>
          <button
            onClick={() => {
              const q = "I want traditional homemade pickles near Salem";
              setQuery(q);
              handleSearch(q);
            }}
            className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100"
          >
            "Homemade pickles"
          </button>
        </div>
      </div>

      {/* AI Extraction Analysis Result Box */}
      {searchResult?.analysis && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50/60 rounded-3xl p-6 border-2 border-blue-200 shadow-md space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-blue-800 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>AI Requirement Analysis</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-800">
            <span className="px-3 py-1 bg-white rounded-xl border border-blue-100 shadow-xs">
              Requirement: <strong className="text-blue-700">{searchResult.analysis.requirement}</strong>
            </span>
            <span className="px-3 py-1 bg-white rounded-xl border border-blue-100 shadow-xs">
              Location: <strong className="text-blue-700">{searchResult.analysis.location}</strong>
            </span>
            <span className="px-3 py-1 bg-white rounded-xl border border-blue-100 shadow-xs">
              Preference: <strong className="text-blue-700">{searchResult.analysis.preference}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Search Results List */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Running AI match algorithm...</div>
      ) : (
        <div className="space-y-8">
          
          {/* Empty search results check */}
          {(!searchResult?.services || searchResult.services.length === 0) &&
           (!searchResult?.products || searchResult.products.length === 0) ? (
            <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-blue-500 mx-auto animate-bounce" />
              <h3 className="text-lg font-extrabold text-slate-900">No exact AI matches found for "{query}"</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Try searching for preset terms like <strong>"Tamil tutor"</strong> or <strong>"Homemade pickles"</strong>, or explore categories above.
              </p>
            </div>
          ) : null}

          {/* Services Matches */}
          {searchResult?.services && searchResult.services.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">Matching Services ({searchResult.services.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {searchResult.services.map((svc: any) => (
                  <div key={svc.id} className="bg-white rounded-3xl p-6 border-2 border-slate-200 hover:border-blue-500 shadow-sm hover:shadow-xl transition-all space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      
                      {/* Match Score Badge & Provider Info */}
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-blue-600 text-white font-extrabold text-xs rounded-full shadow-xs">
                          {svc.matchScore ?? 92}% AI Match
                        </span>
                        <span className="text-base font-black text-blue-600">₹{svc.price} / {svc.duration}</span>
                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900">{svc.title}</h3>
                      <p className="text-xs text-slate-600">{svc.description}</p>

                      {/* Breakdown Bullet Points */}
                      <div className="p-3 bg-blue-50/70 rounded-xl space-y-1 text-xs text-blue-900 font-medium border border-blue-100">
                        {svc.matchReasons?.map((reason: string, rIdx: number) => (
                          <p key={rIdx} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                            <span>{reason}</span>
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 flex gap-3">
                      <button
                        onClick={() => navigate(`/providers/${svc.providerId}`)}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50"
                      >
                        View Profile
                      </button>
                      <button
                        onClick={() => handleQuickBookService(svc)}
                        className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md"
                      >
                        Book Service
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Products Matches */}
          {searchResult?.products && searchResult.products.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">Matching Products ({searchResult.products.length})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResult.products.map((prod: any) => (
                  <div key={prod.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
                    <div className="relative h-44 bg-slate-100">
                      <img src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" />
                      <span className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-md text-blue-900 font-extrabold text-xs rounded-full">
                        ₹{prod.price}
                      </span>
                    </div>

                    <div className="p-5 space-y-2 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                          {prod.category}
                        </span>
                        <span className="text-[11px] font-bold text-blue-700">{prod.matchScore ?? 95}% Match</span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 text-base">{prod.name}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{prod.description}</p>
                    </div>

                    <div className="p-4 bg-[#F8FAFC] border-t border-slate-100 flex gap-2">
                      <button
                        onClick={() => handleQuickBookProduct(prod)}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md"
                      >
                        Buy Product (₹{prod.price})
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
