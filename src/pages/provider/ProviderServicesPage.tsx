import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { serviceService } from '../../services/serviceService';
import { seedService } from '../../services/seedService';
import { aiService } from '../../services/aiService';
import { Service } from '../../types';
import { Plus, Wrench, Sparkles, Clock, MapPin, X, Pencil, Trash2 } from 'lucide-react';
import { AudioSpeakButton } from '../../components/AudioSpeakButton';

export const ProviderServicesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { t, language } = useLanguage();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Tutoring & Education');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('350');
  const [duration, setDuration] = useState('1 hour');
  const [location, setLocation] = useState('Salem');
  const [workMode, setWorkMode] = useState<'online' | 'offline' | 'both'>('both');
  const [availability, setAvailability] = useState('Mon - Fri (4 PM - 7 PM)');
  const [isGenerating, setIsGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchServices = async () => {
    if (!user?.uid) {
      setServices([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const list = await serviceService.getProviderServices(user.uid);
    setServices(list);
    setLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, [user]);

  const handleGenerateDescription = async () => {
    if (!title.trim()) {
      showToast('Enter service title first', 'info');
      return;
    }
    setIsGenerating(true);
    const aiDesc = await aiService.generateServiceDescription(title, category);
    setDescription(aiDesc);
    setIsGenerating(false);
    showToast('AI service description generated!', 'success');
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) {
      showToast('Please log in first', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const serviceData = {
        title,
        description,
        category,
        price: Number(price),
        duration,
        location,
        workMode,
        availability,
        updatedAt: new Date().toISOString()
      };

      if (editingService) {
        await serviceService.updateService(editingService.id, serviceData);
        showToast(`Service "${title}" updated successfully!`, 'success');
      } else {
        const created = await serviceService.createService({
          ...serviceData,
          providerId: user.uid,
          providerName: user.name || "SilverHands Provider",
          providerPhoto: user?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
          status: 'active',
          createdAt: new Date().toISOString()
        });
        showToast(`Service "${created.title}" published!`, 'success');
      }

      setIsModalOpen(false);
      resetForm();
      fetchServices();
    } catch (err: any) {
      showToast(editingService ? 'Error updating service' : 'Error publishing service', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditService = (s: Service) => {
    setEditingService(s);
    setTitle(s.title);
    setCategory(s.category);
    setDescription(s.description);
    setPrice(s.price.toString());
    setDuration(s.duration);
    setLocation(s.location || 'Salem');
    setWorkMode(s.workMode || 'both');
    setAvailability(s.availability || 'Mon - Fri (4 PM - 7 PM)');
    setIsModalOpen(true);
  };

  const handleDeleteService = async (svcId: string, svcTitle: string) => {
    if (window.confirm(`Are you sure you want to remove the service "${svcTitle}"?`)) {
      try {
        await serviceService.deleteService(svcId);
        showToast(`Service "${svcTitle}" removed successfully!`, 'success');
        fetchServices();
      } catch (err) {
        showToast('Error removing service', 'error');
      }
    }
  };

  const handleSeedCatalog = async () => {
    if (!user?.uid) return;
    showToast('Adding sample products & services to your profile...', 'info');
    await seedService.seedUserCatalog(user.uid, user.name || 'SilverHands Provider', user.photoURL);
    showToast('Services & products added to your account!', 'success');
    fetchServices();
  };

  const resetForm = () => {
    setEditingService(null);
    setTitle('');
    setCategory('Tutoring & Education');
    setDescription('');
    setPrice('350');
    setDuration('1 hour');
    setLocation('Salem');
    setWorkMode('both');
    setAvailability('Mon - Fri (4 PM - 7 PM)');
  };

  const getAudioText = (s: Service) => {
    if (language === 'ta') {
      return `சேவை தலைப்பு: ${s.title}. பிரிவு: ${s.category}. கட்டணம்: ${s.price} ரூபாய். வேலை முறை: ${s.workMode}. விவரம்: ${s.description}`;
    } else if (language === 'hi') {
      return `सेवा का शीर्षक: ${s.title}. श्रेणी: ${s.category}. शुल्क: ${s.price} रुपये. कार्य मोड: ${s.workMode}. विवरण: ${s.description}`;
    }
    return `Service title: ${s.title}. Category: ${s.category}. Price: ${s.price} rupees per ${s.duration}. Work mode: ${s.workMode}. Description: ${s.description}`;
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('myServices')}</h1>
          <p className="text-xs text-slate-500 mt-1">Cooking lessons, tutoring, tailoring, mentoring & home visits</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSeedCatalog}
            className="px-4 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-extrabold text-xs border border-amber-200 shadow-xs flex items-center gap-1.5 transition-all"
            title="Populate authentic sample products & services"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>+ Add Sample Catalog</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{t('addService')}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Loading services...</div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
          <Wrench className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Services Created Yet</h3>
          <button onClick={() => setIsModalOpen(true)} className="px-6 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl">
            {t('addService')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((s) => (
            <div key={s.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                  {s.category}
                </span>
                <div className="flex items-center gap-2">
                  <AudioSpeakButton text={getAudioText(s)} size="sm" />
                  <span className="text-lg font-black text-blue-600">₹{s.price} / {s.duration}</span>
                </div>
              </div>

              <h3 className="font-extrabold text-slate-900 text-lg">{s.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 font-medium">
                <div className="flex flex-wrap gap-4">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" /> {s.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" /> {s.availability}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    onClick={() => handleEditService(s)}
                    className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    title="Edit Service"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteService(s.id, s.title)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Remove Service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-100 relative space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">{editingService ? 'Edit Service' : t('addService')}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }} 
                className="text-slate-400 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Service Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 1-on-1 Tamil Reading & Spoken Fluency Mentoring"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Tutoring & Education">Tutoring & Education</option>
                    <option value="Cooking & Catering">Cooking & Catering</option>
                    <option value="Tailoring & Fashion">Tailoring & Fashion</option>
                    <option value="Handicrafts">Handicrafts</option>
                    <option value="Care & Mentoring">Care & Mentoring</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Description</label>
                  <button
                    type="button"
                    onClick={handleGenerateDescription}
                    className="text-xs font-extrabold text-blue-600 flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Generate AI Description</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Work Mode</label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as any)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="both">Online & Home Visit</option>
                    <option value="online">Online Only</option>
                    <option value="offline">Offline / Home Visit Only</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="flex-1 py-3 rounded-xl border border-slate-200 font-semibold text-slate-600 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-extrabold text-sm shadow-md"
                >
                  {submitting ? (editingService ? 'Saving...' : 'Publishing...') : (editingService ? 'Save Changes' : 'Publish Service')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
