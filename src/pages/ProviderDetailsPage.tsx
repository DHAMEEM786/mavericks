import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { profileService } from '../services/profileService';
import { productService } from '../services/productService';
import { serviceService } from '../services/serviceService';
import { reviewService } from '../services/reviewService';
import { orderService } from '../services/orderService';
import { userService } from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { ProviderProfile, Product, Service, Review, User as UserType } from '../types';
import { Star, ShieldCheck, MapPin, Award, CheckCircle2 } from 'lucide-react';

export const ProviderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const providerId = id || "";
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [providerUser, setProviderUser] = useState<UserType | null>(null);
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetails = async () => {
      if (!providerId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const [u, p, prodList, svcList, revList] = await Promise.all([
        userService.getUserProfile(providerId),
        profileService.getProviderProfile(providerId),
        productService.getProviderProducts(providerId),
        serviceService.getProviderServices(providerId),
        reviewService.getProviderReviews(providerId)
      ]);
      setProviderUser(u);
      setProfile(p);
      setProducts(prodList);
      setServices(svcList);
      setReviews(revList);
      setLoading(false);
    };
    loadDetails();
  }, [providerId]);

  const providerName = providerUser?.name || "SilverHands Provider";
  const providerPhoto = providerUser?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80";

  const handleBuyProduct = async (product: Product) => {
    if (!user) {
      showToast('Please sign in to place an order', 'info');
      navigate('/login');
      return;
    }
    navigate(`/customer/request/new?providerId=${providerId}&productId=${product.id}&type=product`);
  };

  const handleBookService = async (svc: Service) => {
    if (!user) {
      showToast('Please sign in to book a service', 'info');
      navigate('/login');
      return;
    }
    navigate(`/customer/request/new?providerId=${providerId}&serviceId=${svc.id}&type=service`);
  };

  if (loading) {
    return <div className="text-center py-16 text-slate-500 font-medium">Loading provider profile...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-16">
      
      {/* Provider Hero Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-5">
            <img
              src={providerPhoto}
              alt={providerName}
              className="w-24 h-24 rounded-3xl object-cover border-4 border-blue-100 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{providerName}</h1>
                <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> 5.0 Rating
                </span>
              </div>
              <p className="text-xs text-blue-600 font-extrabold mt-0.5">SilverHands Verified Provider</p>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> {providerUser?.location || "Salem, Tamil Nadu"} • {profile?.experienceYears || 5} Years Experience
              </p>
            </div>
          </div>
        </div>

        {/* Verification Badges */}
        <div className="flex flex-wrap gap-3">
          <span className="px-3.5 py-1.5 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-xs font-extrabold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-green-600" /> Phone Verified
          </span>
          <span className="px-3.5 py-1.5 rounded-2xl bg-green-50 border border-green-200 text-green-800 text-xs font-extrabold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-green-600" /> Identity Verified
          </span>
          <span className="px-3.5 py-1.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-extrabold flex items-center gap-1.5">
            <Award className="w-4 h-4 text-blue-600" /> SilverHands Trusted
          </span>
        </div>

        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">About & Story</h3>
          <p className="text-slate-800 text-sm leading-relaxed">
            {profile?.about || profile?.bio || "Passionate about providing quality products and services on SilverHands."}
          </p>
        </div>
      </div>

      {/* Services offered */}
      {services.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">Offered Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((svc) => (
              <div key={svc.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                      {svc.category}
                    </span>
                    <span className="text-lg font-black text-blue-600">₹{svc.price} / {svc.duration}</span>
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">{svc.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{svc.description}</p>
                </div>

                <button
                  onClick={() => handleBookService(svc)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md"
                >
                  Book Service (₹{svc.price})
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Products offered */}
      {products.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">Available Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((prod) => (
              <div key={prod.id} className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm flex flex-col justify-between">
                <div className="relative h-44 bg-slate-100">
                  <img src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-md text-blue-900 font-extrabold text-xs rounded-full">
                    ₹{prod.price}
                  </span>
                </div>

                <div className="p-5 space-y-2 flex-1">
                  <h3 className="font-extrabold text-slate-900 text-base">{prod.name}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{prod.description}</p>
                </div>

                <div className="p-4 bg-[#F8FAFC] border-t border-slate-100">
                  <button
                    onClick={() => handleBuyProduct(prod)}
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

      {/* Reviews */}
      {reviews.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">Community Reviews</h2>

          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">{rev.customerName}</span>
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-700 italic">"{rev.review}"</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
