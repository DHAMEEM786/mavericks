import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { productService } from '../../services/productService';
import { serviceService } from '../../services/serviceService';
import { Product, Service } from '../../types';
import { VoiceAssistantModal } from '../../components/VoiceAssistantModal';
import { Search, Mic, Sparkles, MapPin, ArrowRight, ShoppingBag, Wrench } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export const CustomerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      setLoading(true);
      const [prods, svcs] = await Promise.all([
        productService.getProducts(),
        serviceService.getServices()
      ]);
      setFeaturedProducts(prods);
      setFeaturedServices(svcs);
      setLoading(false);
    };
    loadFeatured();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/customer/search?q=${encodeURIComponent(query)}`);
  };

  const categories = [
    { label: '🍲 Food', name: 'Food & Beverage' },
    { label: '🧵 Tailoring', name: 'Tailoring & Fashion' },
    { label: '📚 Tutoring', name: 'Tutoring & Education' },
    { label: '🎨 Handicrafts', name: 'Handicrafts' },
    { label: '🌱 Gardening', name: 'Home & Garden' },
    { label: '👶 Childcare', name: 'Care & Mentoring' },
  ];

  return (
    <div className="space-y-10 pb-16">
      
      {/* Header Search Hero */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-800 rounded-3xl p-6 sm:p-10 text-white shadow-xl space-y-6 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <span className="px-3.5 py-1 rounded-full bg-white/20 text-xs font-bold text-blue-100 border border-white/20 inline-block">
            SilverHands Customer Portal
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            What are you looking for today?
          </h1>
          <p className="text-blue-100 text-sm">
            Discover trusted local homemakers, senior artisans, and experienced tutors near you.
          </p>
        </div>

        {/* Natural Language Search Field with Voice Mic Icon */}
        <form onSubmit={handleSearchSubmit} className="relative z-10 max-w-3xl">
          <div className="relative flex items-center">
            <Search className="w-6 h-6 text-slate-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try: "I need a home tutor" or "Homemade pickles"'
              className="w-full pl-13 pr-24 py-4 sm:py-5 rounded-2xl bg-white text-slate-900 text-sm sm:text-base font-medium shadow-2xl focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all placeholder:text-slate-400"
            />
            <div className="absolute right-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsVoiceOpen(true)}
                className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                title="Speak to Search"
              >
                <Mic className="w-5 h-5 animate-pulse" />
              </button>
              <button
                type="submit"
                className="hidden sm:flex px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all"
              >
                Search
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Category Pills Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">{t('exploreCategories')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((cat, idx) => {
            const labelStr = cat.name === 'Food & Beverage' ? '🍲 ' + t('categoryFood', 'Food') :
                             cat.name === 'Tailoring & Fashion' ? '🧵 ' + t('categoryTailoring', 'Tailoring') :
                             cat.name === 'Tutoring & Education' ? '📚 ' + t('categoryTutoring', 'Tutoring') :
                             cat.name === 'Handicrafts' ? '🎨 ' + t('categoryHandicrafts', 'Handicrafts') :
                             cat.name === 'Home & Garden' ? '🌱 ' + t('categoryGardening', 'Gardening') :
                             '👶 ' + t('categoryChildcare', 'Childcare');
            return (
              <button
                key={idx}
                onClick={() => navigate(`/customer/search?category=${encodeURIComponent(cat.name)}`)}
                className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all text-left flex items-center gap-3 font-bold text-xs text-slate-800"
              >
                <span className="text-2xl">{labelStr.split(' ')[0]}</span>
                <span className="truncate">{labelStr.split(' ').slice(1).join(' ')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Real-time Products Showcase */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{t('availableProducts')}</h2>
            <p className="text-xs text-slate-500">{t('productsSub')}</p>
          </div>
          <Link to="/customer/search" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
            <span>{t('viewAll')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-slate-500 py-4">{t('loadingProducts', 'Loading real-time products...')}</p>
        ) : featuredProducts.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-xs font-medium space-y-2">
            <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
            <p>{t('noProductsPublished', 'No products published yet in Cloud Firestore.')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((p) => (
              <div key={p.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
                <div className="relative h-44 bg-slate-100">
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-md text-blue-900 font-extrabold text-xs rounded-full">
                    ₹{p.price}
                  </span>
                </div>

                <div className="p-5 space-y-2 flex-1">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                    {p.category}
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-base">{p.name}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{p.description}</p>
                </div>

                <div className="p-4 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">{t('byText')} {p.providerName || 'Provider'}</span>
                  <Link
                    to={`/providers/${p.providerId}`}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-xs"
                  >
                    {t('viewRequestBtn')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real-time Services Showcase */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{t('availableServices')}</h2>
            <p className="text-xs text-slate-500">{t('servicesSub')}</p>
          </div>
        </div>

        {loading ? (
          <p className="text-xs text-slate-500 py-4">{t('loadingServices', 'Loading real-time services...')}</p>
        ) : featuredServices.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-xs font-medium space-y-2">
            <Wrench className="w-8 h-8 text-slate-300 mx-auto" />
            <p>{t('noServicesPublished', 'No services published yet in Cloud Firestore.')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredServices.map((s) => (
              <div key={s.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl transition-all space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                      {s.category}
                    </span>
                    <span className="text-base font-black text-blue-600">₹{s.price} / {s.duration}</span>
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">{s.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{s.description}</p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
                  <span className="text-slate-500 font-medium">{t('byText')} {s.providerName || 'Provider'}</span>
                  <Link
                    to={`/providers/${s.providerId}`}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-xs"
                  >
                    {t('viewRequestBtn')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onTranscriptReceived={(transcript) => {
          setQuery(transcript);
          navigate(`/customer/search?q=${encodeURIComponent(transcript)}`);
        }}
      />

    </div>
  );
};
