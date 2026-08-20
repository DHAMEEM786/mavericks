import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { serviceService } from '../../services/serviceService';
import { seedService } from '../../services/seedService';
import { projectService } from '../../services/projectService';
import { earningService } from '../../services/earningService';
import { Order, Product, Service, ProjectApplication, EarningTransaction } from '../../types';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Star, 
  Bot, 
  Sparkles, 
  Plus, 
  ArrowRight,
  ShieldCheck, 
  Award,
  Wallet,
  Briefcase,
  AlertTriangle
} from 'lucide-react';

export const ProviderDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [applications, setApplications] = useState<ProjectApplication[]>([]);
  const [transactions, setTransactions] = useState<EarningTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [ordList, prodList, svcList, appList, transList] = await Promise.all([
        orderService.getProviderOrders(user.uid),
        productService.getProviderProducts(user.uid),
        serviceService.getProviderServices(user.uid),
        projectService.getUserApplications(user.uid),
        earningService.getUserEarnings(user.uid)
      ]);
      setOrders(ordList);
      setProducts(prodList);
      setServices(svcList);
      setApplications(appList);
      setTransactions(transList);
    } catch (err) {
      console.error("Error loading dashboard data", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Seeding
  const handleSeedCatalog = async () => {
    if (!user?.uid) return;
    showToast('Populating sample products, services & project gigs in Firestore...', 'info');
    await seedService.seedUserCatalog(user.uid, user.name || 'SilverHands Provider', user.photoURL);
    showToast('Catalog & Opportunities populated successfully!', 'success');
    loadData();
  };

  // Completion calculation
  const getCompletionPercent = () => {
    if (!user) return 0;
    const hasBasic = (user.name || '').trim() && (user.phone || '').trim() && (user.location || '').trim() && (user.bio || '').trim() && (user.photoURL || '').trim();
    const hasEdu = (user.education || '').trim();
    const hasSkills = user.skills && user.skills.length > 0;
    const hasExp = (user.experience || '').trim();
    const hasPortfolio = user.portfolio && user.portfolio.length > 0;
    const hasInterests = user.interests && user.interests.length > 0;
    const hasAvailability = (user.availability || '').trim();

    return (hasBasic ? 20 : 0) + 
           (hasEdu ? 15 : 0) + 
           (hasSkills ? 20 : 0) + 
           (hasExp ? 15 : 0) + 
           (hasPortfolio ? 15 : 0) + 
           (hasInterests ? 10 : 0) + 
           (hasAvailability ? 5 : 0);
  };

  const completionPct = getCompletionPercent();

  const getMissingDetailNames = () => {
    if (!user) return [];
    const missing = [];
    const hasBasic = (user.name || '').trim() && (user.phone || '').trim() && (user.location || '').trim() && (user.bio || '').trim() && (user.photoURL || '').trim();
    if (!hasBasic) missing.push('Basic Info (Name, Photo, Bio, Phone)');
    if (!(user.education || '').trim()) missing.push('Education History');
    if (!user.skills || user.skills.length === 0) missing.push('Skills List');
    if (!(user.experience || '').trim()) missing.push('Experience Description');
    if (!user.portfolio || user.portfolio.length === 0) missing.push('Portfolio Links');
    if (!user.interests || user.interests.length === 0) missing.push('Interests List');
    if (!(user.availability || '').trim()) missing.push('Availability Hours');
    return missing;
  };

  const missingDetails = getMissingDetailNames();

  // Financial calculations
  const paidOrdersSum = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.amount, 0);
  const paidTransactionsSum = transactions.filter(t => t.status === 'PAID').reduce((sum, t) => sum + t.amount, 0);
  const totalEarnings = paidOrdersSum + paidTransactionsSum;

  const pendingOrdersSum = orders.filter(o => o.status === 'pending' || o.status === 'accepted' || o.status === 'in_progress').reduce((sum, o) => sum + o.amount, 0);
  const pendingTransactionsSum = transactions.filter(t => t.status === 'PENDING').reduce((sum, t) => sum + t.amount, 0);
  const totalPending = pendingOrdersSum + pendingTransactionsSum;

  const uniqueCustomers = new Set(orders.map(o => o.customerId)).size;

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header Greeting */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-850 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold text-blue-105 border border-white/20 inline-block">
              {t('providerMode')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {t('goodMorning')}, {user?.name?.split(' ')[0] || 'Provider'} 👋
            </h1>
            <p className="text-blue-100 text-sm max-w-xl">
              {t('welcomeBackWorkspace')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSeedCatalog}
              className="px-4 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-xs shadow-lg flex items-center gap-1.5 transition-transform transform hover:scale-105"
            >
              <Sparkles className="w-4 h-4 text-slate-900" />
              <span>{t('seedGigsProductsBtn')}</span>
            </button>

            <Link
              to="/provider/products"
              className="px-5 py-3 rounded-2xl bg-white hover:bg-blue-50 text-blue-900 font-bold text-xs shadow-lg flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4 text-blue-600" />
              <span>{t('addProduct')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Profile Completion Reminder Widget */}
      <div className="bg-white rounded-3xl p-5 border border-slate-205 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">{t('livelihoodProfileCompletion')}</h2>
              {completionPct < 100 ? (
                <p className="text-xs text-slate-500 mt-0.5">{t('optimizeGigSuggestions')}</p>
              ) : (
                <p className="text-xs text-emerald-600 font-semibold mt-0.5">✨ {t('profileCompletedMatches')}</p>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-lg font-black text-blue-650 px-3 py-1 bg-blue-50 border border-blue-100 rounded-xl">
              {t('profilePercentText')} {completionPct}% {t('percentCompleteText')}
            </span>
          </div>
        </div>

        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div 
            className="bg-blue-600 h-full transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          ></div>
        </div>

        {completionPct < 100 && (
          <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-amber-800 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" /> {t('missingInformation')}
              </span>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                {missingDetails.join(', ')}
              </p>
            </div>
            <Link 
              to="/provider/profile" 
              className="text-xs font-extrabold text-blue-700 hover:text-blue-800 shrink-0 border-b border-blue-700"
            >
              {t('completeProfileNow')}
            </Link>
          </div>
        )}
      </div>
      {/* METRICS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Link to="/provider/earnings" className="bg-white rounded-2xl p-5 border border-slate-205 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-505 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">{t('totalEarnings')}</span>
            <div className="w-8 h-8 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-909">₹{totalEarnings.toLocaleString('en-IN')}</p>
          <span className="text-[11px] font-semibold text-green-600 flex items-center gap-1 mt-1">
            {t('paidOrdersGigs')}
          </span>
        </Link>

        <Link to="/provider/earnings" className="bg-white rounded-2xl p-5 border border-slate-205 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-505 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">{t('pendingPayouts')}</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-909">₹{totalPending.toLocaleString('en-IN')}</p>
          <span className="text-[11px] font-semibold text-amber-600 mt-1 block">{t('awaitingCompletion')}</span>
        </Link>

        <Link to="/provider/orders" className="bg-white rounded-2xl p-5 border border-slate-205 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">{t('totalOrdersText')}</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{orders.length}</p>
          <span className="text-[11px] font-semibold text-slate-500 mt-1 block">{t('activeAndCompleted')}</span>
        </Link>

        <div className="bg-white rounded-2xl p-5 border border-slate-205 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider">{t('buyersText')}</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{uniqueCustomers}</p>
          <span className="text-[11px] font-semibold text-indigo-600 mt-1 block">{t('uniqueBuyers')}</span>
        </div>
      </div>

      {/* PROMINENT AI GROWTH ASSISTANT CARD */}
      <div className="bg-gradient-to-r from-blue-50 via-indigo-50/50 to-white rounded-3xl p-6 sm:p-8 border-2 border-blue-200 shadow-md relative">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-605 text-white flex items-center justify-center shadow-md">
              <Bot className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold text-slate-900">🤖 {t('aiGrowthWorkspace')}</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black uppercase">
                  {t('connectedText')}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{t('aiWorkspaceDesc')}</p>
            </div>
          </div>

          <Link
            to="/provider/ai-assistant"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 shadow-md"
          >
            <span>{t('launchAiWorkspace')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-blue-105 shadow-sm space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-750 bg-blue-50 px-2 py-0.5 rounded-md">
              {t('targetSkillsMatches')}
            </span>
            <p className="text-xs font-semibold text-slate-707">
              {t('skillsMatchesDesc')}
            </p>
            <Link
              to="/provider/ai-assistant"
              className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all"
            >
              <span>{t('viewRecommendationsText')}</span>
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-blue-105 shadow-sm space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-750 bg-indigo-50 px-2 py-0.5 rounded-md">
              {t('skillRoadmaps')}
            </span>
            <p className="text-xs font-semibold text-slate-707">
              {t('roadmapsDesc')}
            </p>
            <Link
              to="/provider/ai-assistant"
              className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all"
            >
              <span>{t('exploreRoadmaps')}</span>
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-blue-105 shadow-sm space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
              {t('skillMaintenance')}
            </span>
            <p className="text-xs font-semibold text-slate-707">
              {t('maintenanceDesc')}
            </p>
            <Link
              to="/provider/ai-assistant"
              className="w-full py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all"
            >
              <span>{t('maintainBadges')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ACTIVE BIDS & PROJECTS PIPELINE */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <Briefcase className="w-5 h-5 text-blue-600" /> Active Bids & Gig Applications
            </h3>
            <p className="text-xs text-slate-500">Track and claim completions for contract gigs</p>
          </div>
          <Link to="/provider/ai-assistant" className="text-xs font-bold text-blue-650 hover:underline">
            Bid on Gigs
          </Link>
        </div>

        {applications.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No active contracts or bids. Go to Client Projects in the AI Workspace to submit a proposal.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {applications.map((app) => (
              <div key={app.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3 text-xs">
                  <div>
                    <h4 className="font-extrabold text-slate-900">{app.projectTitle}</h4>
                    <span className="text-[10px] text-slate-450 block mt-0.5">Applied Date: {new Date(app.appliedDate).toLocaleDateString()}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                    app.status === 'COMPLETED' ? 'bg-green-105 text-green-700' :
                    app.status === 'SELECTED' ? 'bg-blue-105 text-blue-700' :
                    'bg-amber-105 text-amber-705'
                  }`}>
                    {app.status}
                  </span>
                </div>

                {app.status === 'SELECTED' && (
                  <div className="flex items-center justify-between border-t border-slate-150 pt-2 text-[11px]">
                    <span className="text-green-700 font-semibold">🎉 Awarded Contract!</span>
                    <button
                      onClick={async () => {
                        try {
                          await projectService.completeProject(app.projectId, app.id);
                          await earningService.addEarning({
                            userId: user!.uid,
                            projectOrServiceId: app.projectId,
                            description: `Completed milestone: ${app.projectTitle}`,
                            amount: 15000, // standard project mockup budget fallback
                            status: 'PAID',
                            transactionId: `txn-${Math.floor(Math.random() * 9000000 + 1000000)}`
                          });
                          showToast("Assigned milestone completed successfully!", "success");
                          loadData();
                        } catch (err) {
                          showToast("Failed to complete project", "error");
                        }
                      }}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-[10px] font-bold shadow-xs cursor-pointer"
                    >
                      Claim Payout
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RECENT SALES ORDERS & PRODUCTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Incoming Orders */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Buyer Direct Product Purchases</h3>
              <p className="text-xs text-slate-500">Retail purchases transacted directly via store page catalog</p>
            </div>
            <Link to="/provider/orders" className="text-xs font-bold text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-slate-550 py-4">Loading real-time catalog orders...</p>
          ) : orders.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-xs font-medium">
              No product store purchases received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 5).map((ord) => (
                <div key={ord.id} className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 flex items-center justify-between gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                      🛍️
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{ord.itemTitle}</h4>
                      <p className="text-xs text-slate-500 font-medium">
                        Customer: {ord.customerName || 'Local Buyer'} • ₹{ord.amount}
                      </p>
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-[10px] font-black capitalize ${
                    ord.status === 'completed' ? 'bg-green-100 text-green-800' :
                    ord.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                    'bg-amber-100 text-amber-805'
                  }`}>
                    {ord.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Products Showcase */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900">Active Catalog Items</h3>
            <Link to="/provider/products" className="text-xs font-bold text-blue-605 hover:underline">
              Manage Catalog
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500 py-4 font-semibold">Refreshing products...</p>
          ) : products.length === 0 ? (
            <div className="p-8 text-center bg-slate-55 rounded-2xl border border-slate-200 text-slate-505 text-xs font-medium">
              No products active. Click seeded data or Create Product.
            </div>
          ) : (
            <div className="space-y-3">
              {products.slice(0, 5).map((prod) => (
                <div key={prod.id} className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <h4 className="font-extrabold text-slate-900 truncate">{prod.name}</h4>
                    <p className="text-[11px] text-slate-500 font-semibold">₹{prod.price} • Stock Left: {prod.stock}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
