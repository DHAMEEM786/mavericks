import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { productService } from '../../services/productService';
import { seedService } from '../../services/seedService';
import { aiService } from '../../services/aiService';
import { storageService } from '../../services/storageService';
import { Product } from '../../types';
import { Plus, Sparkles, Package, Image as ImageIcon, X, Pencil, Trash2 } from 'lucide-react';
import { AudioSpeakButton } from '../../components/AudioSpeakButton';

export const ProviderProductsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { t, language } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Food & Beverage');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('250');
  const [stock, setStock] = useState('30');
  const [location, setLocation] = useState('Salem');
  const [deliveryOption, setDeliveryOption] = useState<'pickup' | 'delivery' | 'both'>('delivery');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=80');
  const [isGenerating, setIsGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    if (!user?.uid) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const list = await productService.getProviderProducts(user.uid);
    setProducts(list);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [user]);

  const handleGenerateDescription = async () => {
    if (!name.trim()) {
      showToast('Please enter a product name first!', 'info');
      return;
    }
    setIsGenerating(true);
    const aiDesc = await aiService.generateProductDescription(name, category);
    setDescription(aiDesc);
    setIsGenerating(false);
    showToast('AI description generated!', 'success');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    showToast('Uploading image to Firebase Storage...', 'info');
    const url = await storageService.uploadImage(file, 'product-images');
    setImageUrl(url);
    showToast('Image uploaded successfully!', 'success');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) {
      showToast('Please log in first', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const productData = {
        name,
        description,
        category,
        price: Number(price),
        stock: Number(stock),
        imageUrl,
        location,
        deliveryOption,
        updatedAt: new Date().toISOString()
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, productData);
        showToast(`Product "${name}" updated successfully!`, 'success');
      } else {
        const created = await productService.createProduct({
          ...productData,
          providerId: user.uid,
          providerName: user.name || "SilverHands Provider",
          providerPhoto: user.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
          status: 'active',
          createdAt: new Date().toISOString()
        });
        showToast(`Product "${created.name}" published to Firestore!`, 'success');
      }

      setIsModalOpen(false);
      resetForm();
      fetchProducts();
    } catch (err: any) {
      showToast(editingProduct ? 'Error updating product' : 'Error publishing product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setDescription(p.description);
    setPrice(p.price.toString());
    setStock(p.stock.toString());
    setLocation(p.location || 'Salem');
    setDeliveryOption(p.deliveryOption || 'delivery');
    setImageUrl(p.imageUrl);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (prodId: string, prodName: string) => {
    if (window.confirm(`Are you sure you want to remove "${prodName}"?`)) {
      try {
        await productService.deleteProduct(prodId);
        showToast(`Product "${prodName}" removed successfully!`, 'success');
        fetchProducts();
      } catch (err) {
        showToast('Error removing product', 'error');
      }
    }
  };

  const handleSeedCatalog = async () => {
    if (!user?.uid) return;
    showToast('Adding sample products & services to your profile...', 'info');
    await seedService.seedUserCatalog(user.uid, user.name || 'SilverHands Provider', user.photoURL);
    showToast('Products & services added to your account!', 'success');
    fetchProducts();
  };

  const resetForm = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice('250');
    setStock('30');
    setCategory('Food & Beverage');
    setDeliveryOption('delivery');
    setImageUrl('https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=80');
  };

  const getAudioText = (p: Product) => {
    if (language === 'ta') {
      return `தயாரிப்பு பெயர்: ${p.name}. பிரிவு: ${p.category}. விலை: ${p.price} ரூபாய். கையிருப்பு: ${p.stock}. விவரம்: ${p.description}`;
    } else if (language === 'hi') {
      return `उत्पाद का नाम: ${p.name}. श्रेणी: ${p.category}. मूल्य: ${p.price} रुपये. स्टॉक: ${p.stock}. विवरण: ${p.description}`;
    }
    return `Product name: ${p.name}. Category: ${p.category}. Price: ${p.price} rupees. Stock: ${p.stock}. Description: ${p.description}`;
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('myProducts')}</h1>
          <p className="text-xs text-slate-500 mt-1">Manage handmade items, snacks, pickles, and crafts</p>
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
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{t('addProduct')}</span>
          </button>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
          <Package className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Products Published Yet</h3>
          <p className="text-xs text-slate-500">Publish your first product or auto-add starter items to your profile.</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleSeedCatalog}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs rounded-xl shadow-sm flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 fill-slate-900" />
              <span>Auto-Add Sample Items</span>
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md"
            >
              {t('addProduct')}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div className="relative h-48 bg-slate-100">
                <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-blue-900 font-extrabold text-xs rounded-full shadow-xs">
                  ₹{p.price}
                </span>
              </div>

              <div className="p-5 space-y-2 flex-1">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                    {p.category}
                  </span>
                  <AudioSpeakButton text={getAudioText(p)} size="sm" />
                </div>
                <h3 className="font-extrabold text-slate-900 text-base">{p.name}</h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{p.description}</p>
              </div>

              <div className="p-4 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                <span>Stock: {p.stock} units</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEditProduct(p)}
                    className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    title="Edit Product"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(p.id, p.name)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Remove Product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-green-600 ml-1">Active</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-blue-100 relative space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">{editingProduct ? 'Edit Product' : t('addProduct')}</h2>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }} 
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Grandma's Avakaya Mango Pickle (500g)"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Tailoring & Fashion">Tailoring & Fashion</option>
                    <option value="Handicrafts">Handicrafts</option>
                    <option value="Home & Garden">Home & Garden</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Description</label>
                  <button
                    type="button"
                    onClick={handleGenerateDescription}
                    disabled={isGenerating}
                    className="text-xs font-extrabold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Generate Description with AI</span>
                  </button>
                </div>

                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter product description or click AI Generator..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stock / Quantity</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Option</label>
                  <select
                    value={deliveryOption}
                    onChange={(e) => setDeliveryOption(e.target.value as any)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="delivery">Doorstep Delivery</option>
                    <option value="pickup">Store / Home Pick-up</option>
                    <option value="both">Both Available</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Image URL / File Upload</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500"
                  />
                  <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1">
                    <ImageIcon className="w-4 h-4" />
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="flex-1 py-3 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md"
                >
                  {submitting ? (editingProduct ? 'Saving...' : 'Publishing...') : (editingProduct ? 'Save Changes' : 'Publish Product')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
