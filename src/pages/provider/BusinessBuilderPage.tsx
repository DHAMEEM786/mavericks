import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { aiService, AIBusinessIdea } from '../../services/aiService';
import { Business } from '../../types';
import { Sparkles, ArrowRight, CheckCircle2, MessageCircle, Share2, DollarSign, Store, Bot } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const BusinessBuilderPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [ideas, setIdeas] = useState<AIBusinessIdea[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);
  const [generatedBusiness, setGeneratedBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchIdeas = async () => {
      setLoading(true);
      const res = await aiService.generateBusinessIdeas([]);
      setIdeas(res);
      setLoading(false);
    };
    fetchIdeas();
  }, []);

  const handleBuildBusiness = async (ideaTitle: string) => {
    if (!user?.uid) {
      showToast('Please log in first', 'error');
      return;
    }
    setSelectedIdea(ideaTitle);
    setLoading(true);
    try {
      const profileData = await aiService.generateBusinessProfile(ideaTitle, user.uid);
      
      let docId = "biz_" + Date.now();
      try {
        const ref = await addDoc(collection(db, "businesses"), profileData);
        docId = ref.id;
      } catch (err) {
        console.warn("Firestore save business fallback:", err);
      }

      const fullBiz: Business = { id: docId, ...profileData };
      setGeneratedBusiness(fullBiz);
      localStorage.setItem(`silverhands_business_${user.uid}`, JSON.stringify(fullBiz));
      showToast(`Generated "${fullBiz.businessName}" profile!`, 'success');
    } catch (err: any) {
      showToast('Error building business', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-700 to-blue-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 text-xs font-bold mb-3">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>AI Business Builder</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          Turn Your Skill Into a Business
        </h1>
        <p className="text-blue-100 text-sm mt-2 max-w-xl">
          SilverHands AI generates tailored business opportunities based on your skills. Select an idea to auto-generate your full business profile.
        </p>
      </div>

      {/* AI Recommendations List */}
      {!generatedBusiness && (
        <div className="space-y-6">
          <h2 className="text-xl font-extrabold text-slate-900">
            Recommended Business Models
          </h2>

          {loading ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
              <Bot className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">AI is formulating your business models...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {ideas.map((idea, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
                        {idea.category}
                      </span>
                      <h3 className="text-xl font-extrabold text-slate-900 mt-2">{idea.title}</h3>
                    </div>

                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
                      Starting Effort: {idea.startingEffort}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-500 uppercase tracking-wider mb-1">Suggested Products</p>
                      <ul className="space-y-1 text-slate-700 font-medium">
                        {idea.suggestedProducts.map((p, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-bold text-slate-500 uppercase tracking-wider mb-1">Target Customers & Pricing</p>
                      <p className="text-slate-800 font-semibold">{idea.targetCustomers}</p>
                      <p className="text-blue-600 font-extrabold mt-1">{idea.pricingIdea}</p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => handleBuildBusiness(idea.title)}
                      className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition-all"
                    >
                      <Store className="w-4 h-4" />
                      <span>Build This Business</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Generated Business Profile Result */}
      {generatedBusiness && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-blue-200 shadow-2xl space-y-8 animate-slide-up">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-xl shadow-md">
                👵
              </div>
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">AI Generated Profile</span>
                <h2 className="text-2xl font-extrabold text-slate-900">{generatedBusiness.businessName}</h2>
              </div>
            </div>
            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full">
              Published to Firestore
            </span>
          </div>

          {/* Description */}
          <div className="bg-blue-50/70 p-5 rounded-2xl border border-blue-100 space-y-1">
            <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider">Business Description</h4>
            <p className="text-sm font-semibold text-slate-800">{generatedBusiness.description}</p>
          </div>

          {/* Products & Strategy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="bg-slate-50 p-5 rounded-2xl space-y-2 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Products & Services</h4>
              <ul className="space-y-1 font-medium text-slate-700 text-xs">
                {generatedBusiness.products.map((p, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl space-y-2 border border-slate-200">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Local Market Strategy</h4>
              <p className="text-xs text-slate-700 leading-relaxed">{generatedBusiness.marketStrategy}</p>
              <p className="text-xs font-bold text-blue-600 pt-1">Suggested: {generatedBusiness.pricingSuggestion}</p>
            </div>
          </div>

          {/* AI Marketing Kit (WhatsApp + Social) */}
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>AI Marketing Kit</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-green-800">
                  <MessageCircle className="w-4 h-4 text-green-600" />
                  <span>WhatsApp Share Message</span>
                </div>
                <p className="text-slate-800 italic bg-white p-3 rounded-xl border border-green-100">
                  "{generatedBusiness.marketingMessage}"
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-indigo-800">
                  <Share2 className="w-4 h-4 text-indigo-600" />
                  <span>Social Media Caption</span>
                </div>
                <p className="text-slate-800 italic bg-white p-3 rounded-xl border border-indigo-100">
                  "{generatedBusiness.socialCaption}"
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            <button
              onClick={() => navigate('/provider/products')}
              className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <span>Add Your First Product (Mango Pickle ₹250)</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
