
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { 
  ShoppingBag, 
  Wind, 
  Sparkles, 
  Heart, 
  Menu, 
  X, 
  ArrowRight,
  ChevronRight,
  Leaf,
  Moon,
  Sun,
  ArrowLeft,
  Trash2,
  Plus,
  Minus
} from 'lucide-react';
import { PRODUCTS } from './constants';
import { Product, RecommendedScent } from './types';
import { getScentRecommendation } from './services/geminiService';

type Page = 'home' | 'collection' | 'ai-match' | 'story' | 'product-detail';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<{product: Product, quantity: number}[]>([]);
  const [moodInput, setMoodInput] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [recommendation, setRecommendation] = useState<RecommendedScent | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const totalCartItems = useMemo(() => cartItems.reduce((acc, item) => acc + item.quantity, 0), [cartItems]);
  const cartTotal = useMemo(() => cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0), [cartItems]);

  const addToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.product.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const navigateTo = (page: Page, product: Product | null = null) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentPage(page);
    setSelectedProduct(product);
    setIsMenuOpen(false);
  };

  const handleScentMatch = async () => {
    if (!moodInput.trim()) return;
    setIsMatching(true);
    try {
      const rec = await getScentRecommendation(moodInput);
      setRecommendation(rec);
    } catch (error) {
      console.error(error);
    } finally {
      setIsMatching(false);
    }
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.5 }
  };

  // --- SUB-COMPONENTS ---

  const Navbar = () => (
    <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-amber-100 h-20">
      <div className="max-w-7xl mx-auto px-4 h-full flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo('home')}>
          <div className="w-10 h-10 bg-amber-600 rounded-full flex items-center justify-center text-white">
            <Wind size={24} />
          </div>
          <span className="text-2xl font-bold tracking-wider text-amber-900 font-serif">DEVIKA</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-amber-900 font-medium uppercase text-xs tracking-widest">
          {['home', 'collection', 'ai-match', 'story'].map((p) => (
            <button 
              key={p}
              onClick={() => navigateTo(p as Page)}
              className={`hover:text-amber-600 transition-colors ${currentPage === p ? 'text-amber-600 border-b border-amber-600' : ''}`}
            >
              {p === 'ai-match' ? 'Scent Matcher' : p === 'story' ? 'Our Story' : p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setIsCartOpen(true)} className="relative p-2 hover:bg-amber-50 rounded-full text-amber-900">
            <ShoppingBag size={24} />
            {totalCartItems > 0 && (
              <span className="absolute top-0 right-0 bg-amber-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                {totalCartItems}
              </span>
            )}
          </button>
          <button className="md:hidden p-2 text-amber-900" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </nav>
  );

  const CartDrawer = () => (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110]" 
          />
          <motion.div 
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            className="fixed top-0 right-0 bottom-0 w-full max-md:max-w-full max-w-md bg-white z-[120] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-stone-100 flex justify-between items-center">
              <h2 className="text-2xl font-serif text-amber-900">Your Basket</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-stone-100 rounded-full">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="text-center py-20 text-stone-400">
                  <ShoppingBag size={48} className="mx-auto mb-4 opacity-20" />
                  <p>Your basket is empty.</p>
                </div>
              ) : (
                cartItems.map(item => (
                  <div key={item.product.id} className="flex gap-4">
                    <img src={item.product.image} className="w-20 h-24 object-cover rounded-xl shadow-sm" />
                    <div className="flex-grow">
                      <h4 className="font-bold text-amber-900">{item.product.name}</h4>
                      <p className="text-amber-700 font-semibold mb-2">₹{item.product.price}</p>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1 border rounded-md hover:bg-stone-50"><Minus size={14}/></button>
                        <span className="text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1 border rounded-md hover:bg-stone-50"><Plus size={14}/></button>
                      </div>
                    </div>
                    <button onClick={() => updateQuantity(item.product.id, -item.quantity)} className="text-stone-300 hover:text-red-500 self-start p-1">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 bg-stone-50 border-t border-stone-200">
                <div className="flex justify-between mb-4 text-lg">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="font-bold text-amber-900">₹{cartTotal}</span>
                </div>
                <button className="w-full bg-amber-900 text-white py-4 rounded-xl font-bold hover:bg-black transition-colors">
                  Checkout Now
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  // --- PAGE VIEWS ---

  const HomePage = () => (
    <>
      <section className="relative h-screen flex items-center bg-spiritual overflow-hidden">
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative max-w-7xl mx-auto px-4 w-full text-white text-center">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400 font-medium tracking-[0.3em] uppercase mb-4">The Essence of Devotion</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-7xl font-bold mb-6 font-serif">Artisanal Dhoop for Modern Rituals</motion.h1>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={() => navigateTo('collection')} className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-full font-semibold transition-all flex items-center justify-center gap-2 group">
              Shop Collection <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>
      
      {/* Featured Grid */}
      <section className="py-24 max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-serif text-amber-900 mb-12 text-center">Handcrafted Favorites</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {PRODUCTS.slice(0, 3).map(p => (
            <div key={p.id} className="group cursor-pointer" onClick={() => navigateTo('product-detail', p)}>
              <div className="aspect-[3/4] rounded-3xl overflow-hidden mb-4 shadow-xl">
                <img src={p.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <h3 className="text-xl font-bold font-serif text-amber-900">{p.name}</h3>
              <p className="text-stone-500 mb-2">₹{p.price}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  const CollectionPage = () => (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-4">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-serif text-amber-900 mb-4">Complete Collection</h1>
        <p className="text-stone-500">Discover our full range of therapeutic fragrances.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
        {PRODUCTS.map(p => (
          <motion.div 
            key={p.id} whileHover={{ y: -10 }}
            className="bg-white rounded-[40px] p-4 shadow-sm border border-stone-100 cursor-pointer"
            onClick={() => navigateTo('product-detail', p)}
          >
            <div className="aspect-[4/5] rounded-[30px] overflow-hidden mb-6 shadow-sm">
              <img src={p.image} className="w-full h-full object-cover" />
            </div>
            <div className="px-4 pb-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-2xl font-bold font-serif text-amber-900">{p.name}</h3>
                <span className="text-amber-600 font-bold">₹{p.price}</span>
              </div>
              <p className="text-stone-500 text-sm mb-6 line-clamp-2">{p.description}</p>
              <button 
                onClick={(e) => { e.stopPropagation(); addToCart(p); }}
                className="w-full bg-stone-900 text-white py-4 rounded-2xl font-bold hover:bg-amber-600 transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const ProductDetailPage = () => {
    if (!selectedProduct) return null;
    return (
      <div className="pt-32 pb-24 max-w-7xl mx-auto px-4">
        <button onClick={() => navigateTo('collection')} className="flex items-center gap-2 text-stone-400 hover:text-amber-900 mb-12 transition-colors">
          <ArrowLeft size={20} /> Back to Collection
        </button>
        <div className="grid md:grid-cols-2 gap-16">
          <div className="rounded-[40px] overflow-hidden aspect-square shadow-2xl border border-stone-100">
            <img src={selectedProduct.image} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-amber-600 font-bold tracking-widest uppercase text-sm">{selectedProduct.tag}</span>
            <h1 className="text-5xl font-serif text-amber-900 mt-4 mb-6 leading-tight">{selectedProduct.name}</h1>
            <p className="text-2xl font-bold text-amber-700 mb-8">₹{selectedProduct.price}</p>
            <p className="text-stone-600 text-lg leading-relaxed mb-10">{selectedProduct.description}</p>
            
            <div className="mb-10">
              <h4 className="font-bold text-amber-900 mb-4 uppercase text-sm tracking-widest">Key Ingredients</h4>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.ingredients.map(ing => (
                  <span key={ing} className="px-4 py-2 bg-amber-50 text-amber-800 rounded-full text-sm font-medium border border-amber-100">
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => addToCart(selectedProduct)}
                className="flex-grow bg-amber-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-900/20"
              >
                <ShoppingBag size={20} /> Add to Cart
              </button>
              <button className="p-5 border border-stone-200 rounded-2xl hover:bg-stone-50 transition-colors">
                <Heart size={24} className="text-stone-400 hover:text-red-500 transition-colors" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const AIMatcherPage = () => (
    <div className="pt-32 pb-24 max-w-4xl mx-auto px-4 text-center">
      <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm mb-6 border border-amber-100">
        <span className="text-amber-600"><Sparkles size={16} /></span>
        <span className="text-sm font-medium text-amber-900">Vedic Intelligence</span>
      </div>
      <h1 className="text-5xl font-serif text-amber-900 mb-8 leading-tight">Personalized Scent Finder</h1>
      <p className="text-stone-600 text-xl mb-12 max-w-2xl mx-auto">
        Share your intention or current mood, and let our spiritual guide suggest the perfect botanical blend.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-12">
        <input 
          type="text" 
          placeholder="Ex: I'm feeling stressed and need peace..."
          value={moodInput}
          onChange={(e) => setMoodInput(e.target.value)}
          className="flex-grow px-8 py-5 rounded-3xl bg-white shadow-xl shadow-amber-900/5 border-2 border-transparent focus:border-amber-200 outline-none text-amber-900 text-lg"
        />
        <button 
          onClick={handleScentMatch}
          disabled={isMatching}
          className="bg-amber-900 hover:bg-black text-white px-10 py-5 rounded-3xl font-bold text-lg transition-all disabled:opacity-50 min-w-[200px] shadow-lg shadow-amber-900/20"
        >
          {isMatching ? 'Searching...' : 'Find My Scent'}
        </button>
      </div>

      <AnimatePresence>
        {recommendation && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-8 md:p-12 rounded-[50px] shadow-2xl border border-amber-100 text-left relative overflow-hidden"
          >
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-amber-600 font-bold tracking-widest uppercase text-sm mb-2">Our Recommendation</h3>
                <h2 className="text-4xl font-serif text-amber-900 mb-4 leading-tight">{recommendation.scentName}</h2>
                <div className="flex items-center gap-2 mb-6 text-amber-800">
                  <Sun size={20} className="text-amber-500" />
                  <span className="font-bold">{recommendation.benefit}</span>
                </div>
                <p className="text-stone-600 mb-10 text-lg leading-relaxed italic">"{recommendation.reasoning}"</p>
                <button 
                  onClick={() => {
                    const prod = PRODUCTS.find(p => p.name.toLowerCase().includes(recommendation.scentName.toLowerCase())) || PRODUCTS[0];
                    navigateTo('product-detail', prod);
                  }}
                  className="bg-amber-100 text-amber-900 px-8 py-4 rounded-2xl font-bold hover:bg-amber-200 transition-colors inline-flex items-center gap-2"
                >
                  View Product <ArrowRight size={18} />
                </button>
              </div>
              <div className="rounded-[40px] overflow-hidden aspect-square shadow-inner bg-stone-50">
                <img src={`https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=800&auto=format&fit=crop&sig=${recommendation.scentName}`} className="w-full h-full object-cover" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const OurStoryPage = () => (
    <div className="pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}>
            <h1 className="text-6xl font-serif text-amber-900 mb-8 leading-tight">Tradition Reimagined <br />For the Soul.</h1>
            <p className="text-stone-600 text-lg leading-relaxed mb-6">
              Devika was born from a simple desire: to return to the purity of ancient Indian rituals without compromising the air we breathe. 
            </p>
            <p className="text-stone-600 text-lg leading-relaxed">
              In a world full of synthetic fragrances and charcoal-heavy incense, we spent years perfecting a formula that uses only temple flowers, sacred barks, and therapeutic oils.
            </p>
          </motion.div>
          <div className="grid grid-cols-2 gap-4">
            <img src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=800&auto=format&fit=crop" className="rounded-3xl aspect-[3/4] object-cover mt-12 shadow-2xl" />
            <img src="https://images.unsplash.com/photo-151523315be47-75841029415c?q=80&w=800&auto=format&fit=crop" className="rounded-3xl aspect-[3/4] object-cover shadow-2xl" />
          </div>
        </div>

        <div className="bg-stone-900 text-white rounded-[60px] p-12 md:p-24 text-center">
          <h2 className="text-4xl font-serif mb-16">The Devika Pillars</h2>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { icon: Leaf, title: "Pure Botanical", text: "Zero charcoal. Zero synthetics. We use only the earth's purest offerings." },
              { icon: Heart, title: "Artisan Empowerment", text: "Supporting over 200 rural artisans through fair trade practices." },
              { icon: Sun, title: "Vedic Wisdom", text: "Formulated using ancient texts to ensure spiritual and physical benefits." }
            ].map(item => (
              <div key={item.title}>
                <item.icon size={48} className="text-amber-500 mx-auto mb-6" />
                <h3 className="text-2xl font-serif mb-4">{item.title}</h3>
                <p className="text-stone-400 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fdfaf6] selection:bg-amber-100 selection:text-amber-900 flex flex-col">
      <motion.div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-amber-600 to-amber-800 z-[100] origin-left" style={{ scaleX }} />
      <Navbar />
      <CartDrawer />

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div key={currentPage} {...fadeInUp}>
            {currentPage === 'home' && <HomePage />}
            {currentPage === 'collection' && <CollectionPage />}
            {currentPage === 'ai-match' && <AIMatcherPage />}
            {currentPage === 'story' && <OurStoryPage />}
            {currentPage === 'product-detail' && <ProductDetailPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="bg-stone-50 border-t border-stone-200 pt-20 pb-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-2">
              <h4 className="text-2xl font-serif text-amber-900 mb-6 uppercase tracking-widest">Devika</h4>
              <p className="text-stone-500 max-w-sm mb-8 leading-relaxed">Artisanal pooja essentials crafted for deep devotion and spiritual harmony. 100% natural, ethical, and soulful.</p>
              <div className="flex gap-4">
                {['Instagram', 'Twitter', 'Facebook'].map(s => <button key={s} className="text-xs uppercase tracking-widest text-amber-700 hover:text-black font-bold transition-colors">{s}</button>)}
              </div>
            </div>
            {['Shop', 'Discover'].map(col => (
              <div key={col}>
                <h5 className="font-bold text-amber-900 mb-6 uppercase text-xs tracking-widest">{col}</h5>
                <ul className="space-y-3 text-stone-500 text-sm">
                  {col === 'Shop' ? ['All Dhoop', 'Gift Sets', 'Subscriptions'].map(i => <li key={i} className="hover:text-amber-900 cursor-pointer transition-colors">{i}</li>) 
                                 : ['Our Process', 'AI Scent Matcher', 'Contact'].map(i => <li key={i} className="hover:text-amber-900 cursor-pointer transition-colors">{i}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-10 border-t border-stone-200 flex justify-between text-[10px] uppercase tracking-[0.2em] text-stone-400">
            <p>© 2024 Devika Dhoop</p>
            <p>Consciously Crafted in India</p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-white z-[60] flex flex-col justify-center items-center gap-8 text-3xl font-serif text-amber-900 md:hidden"
          >
            {['home', 'collection', 'ai-match', 'story'].map(p => (
              <button key={p} onClick={() => navigateTo(p as Page)}>{p === 'ai-match' ? 'Scent Matcher' : p}</button>
            ))}
            <button onClick={() => setIsMenuOpen(false)} className="p-4 rounded-full bg-amber-50 text-amber-900 mt-8 transition-colors"><X /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
