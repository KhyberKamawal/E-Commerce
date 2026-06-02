import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          axios.get('/api/products'),
          axios.get('/api/categories'),
        ]);
        setProducts(productsRes.data.data);
        setCategories(categoriesRes.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const addToCartHandler = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();

    if (!userInfo) {
      toast.info('Please log in to add items to your cart');
      navigate('/login');
      return;
    }

    try {
      await axios.post(
        '/api/cart',
        { productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${userInfo.token}` } }
      );
      toast.success('Product added to cart!');
    } catch (error) {
      toast.error('Error adding product to cart');
      console.error(error);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === '' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-2 border-stone-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-stone-500 text-sm tracking-widest uppercase font-medium">
            Loading Collection
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen font-sans">

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative h-[92vh] min-h-[620px] overflow-hidden">
        {/* Full-bleed background image */}
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800&q=85"
          alt="Luxury store interior"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Gradient overlay — dark at bottom for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/30 to-stone-950/10" />

        {/* Top-left wordmark */}
        <div className="absolute top-8 left-10 z-20">
          <span className="text-white/90 text-xs tracking-[0.25em] uppercase font-semibold">
            Elegant&nbsp;E‑Shop
          </span>
        </div>

        {/* Sale badge top-right */}
        <div className="absolute top-8 right-10 z-20">
          <span className="border border-white/30 text-white/80 text-[10px] tracking-[0.2em] uppercase px-4 py-1.5 rounded-full backdrop-blur-sm bg-white/5">
            Summer Sale — Up to 50 % Off
          </span>
        </div>

        {/* Hero copy — bottom-left */}
        <div className="absolute bottom-0 left-0 right-0 z-20 px-10 md:px-16 pb-14 md:pb-20">
          <div className="max-w-2xl">
            <h1
              className="text-5xl md:text-7xl font-black text-white leading-[1.02] tracking-tight mb-5"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
            >
              Curated for<br />
              <span className="italic font-light text-stone-300">the Discerning</span>
            </h1>
            <p className="text-stone-300 text-base md:text-lg font-light leading-relaxed mb-8 max-w-lg">
              High-end electronics and designer accessories, hand-picked with
              meticulous attention to quality and craft.
            </p>

            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  document
                    .getElementById('catalog')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white text-stone-900 px-8 py-3.5 rounded-full text-sm font-bold tracking-wide hover:bg-stone-100 transition duration-200 shadow-lg"
              >
                Shop the Collection
              </button>
              <span className="text-stone-400 text-xs tracking-widest uppercase hidden sm:block">
                {products.length}+ Products Available
              </span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 right-10 z-20 hidden md:flex flex-col items-center gap-2 text-white/40">
          <span className="text-[9px] tracking-[0.2em] uppercase rotate-90 origin-center mb-4">
            Scroll
          </span>
          <div className="w-px h-12 bg-white/20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/60 animate-bounce" />
          </div>
        </div>
      </section>

      {/* ── Trust Bar ─────────────────────────────────────── */}
      <div className="bg-stone-900 text-stone-300">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-center gap-8 md:gap-16">
          {[
            { icon: '🚚', label: 'Free Shipping over $99' },
            { icon: '↩️', label: '30-Day Returns' },
            { icon: '🔒', label: 'Secure Checkout' },
            { icon: '⭐', label: '50 000+ Happy Customers' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2.5 text-xs tracking-wide">
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main Catalog ──────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-16 pb-24" id="catalog">

        {/* Section header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs text-stone-400 tracking-[0.2em] uppercase mb-1">
              Our Selection
            </p>
            <h2
              className="text-3xl md:text-4xl font-black text-stone-900 tracking-tight"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
            >
              Premium Collection
            </h2>
          </div>
          <p className="text-stone-400 text-sm">
            {filteredProducts.length} item{filteredProducts.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Search + Filter bar */}
        <div className="bg-white border border-stone-200 rounded-2xl p-4 mb-10 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center shadow-sm">
          {/* Search */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search products…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-800 focus:bg-white transition"
            />
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px h-8 bg-stone-200 self-center" />

          {/* Category pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 ${selectedCategory === ''
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
            >
              All
            </button>
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 ${selectedCategory === cat
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-stone-100">
            <p className="text-4xl mb-4">🛍️</p>
            <h3 className="text-lg font-bold text-stone-800 mb-2">No products found</h3>
            <p className="text-stone-400 text-sm max-w-xs mx-auto mb-6">
              Try adjusting your search or category filter.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
              }}
              className="bg-stone-900 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-stone-700 transition"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const isLowStock = product.stock < 10 && product.stock > 0;
              const isOutOfStock = product.stock === 0;

              return (
                <div
                  key={product._id}
                  className="group bg-white rounded-2xl border border-stone-100 overflow-hidden flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                >
                  {/* Image */}
                  <div className="relative h-56 bg-stone-100 overflow-hidden">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center">
                        <span className="text-stone-400 text-xs tracking-widest uppercase">
                          No Image
                        </span>
                      </div>
                    )}

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      <span className="bg-white/95 text-stone-700 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                        {product.category}
                      </span>
                      {isLowStock && (
                        <span className="bg-amber-500 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full animate-pulse">
                          Low Stock
                        </span>
                      )}
                      {isOutOfStock && (
                        <span className="bg-stone-700 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                          Sold Out
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-stone-900 text-sm leading-snug mb-1.5 line-clamp-1 group-hover:text-stone-600 transition-colors">
                      {product.title}
                    </h3>
                    <p className="text-stone-400 text-xs leading-relaxed line-clamp-2 mb-4 flex-1">
                      {product.description || 'No description available.'}
                    </p>

                    {/* Price */}
                    <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-xl font-black text-stone-900">
                        ${product.price.toFixed(2)}
                      </span>
                      <span className="text-stone-400 text-[10px] font-medium">USD</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-4 border-t border-stone-100">
                      <Link
                        to={`/product/${product._id}`}
                        className="flex-1 text-center text-xs font-semibold py-2.5 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition"
                      >
                        View Details
                      </Link>
                      <button
                        onClick={(e) => addToCartHandler(e, product._id)}
                        disabled={isOutOfStock}
                        className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl transition ${isOutOfStock
                            ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                            : 'bg-stone-900 text-white hover:bg-stone-700'
                          }`}
                      >
                        {isOutOfStock ? 'Sold Out' : '+ Add to Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ── Footer CTA ────────────────────────────────────── */}
      <section className="bg-stone-900 py-20 px-6 text-center">
        <p className="text-stone-400 text-xs tracking-[0.2em] uppercase mb-3">
          Limited Time
        </p>
        <h2
          className="text-3xl md:text-5xl font-black text-white mb-5 tracking-tight"
          style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
        >
          Summer Sale — 50 % Off
        </h2>
        <p className="text-stone-400 text-sm md:text-base max-w-md mx-auto mb-8">
          Refresh your collection with our most coveted pieces at unbeatable prices. Offer ends soon.
        </p>
        <button
          onClick={() =>
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
          }
          className="bg-white text-stone-900 px-10 py-3.5 rounded-full text-sm font-bold tracking-wide hover:bg-stone-100 transition"
        >
          Shop Now
        </button>
      </section>
    </div>
  );
};

export default Home;