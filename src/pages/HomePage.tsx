import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { api, extractApiError } from '../lib/api';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';

type ShowcaseTab = 'new' | 'bestsellers' | 'offers' | 'featured';

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('new');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    api
      .get<{ products?: Product[] }>('/products')
      .then((res) => {
        const list = Array.isArray(res.data?.products) ? res.data.products : [];
        setProducts(list);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const safeProducts = Array.isArray(products) ? products : [];
  const displayedProducts = safeProducts
    .filter((p) => {
      if (!p) return false;
      if (activeTab === 'new') return Boolean(p.isNewArrival);
      if (activeTab === 'bestsellers') return Boolean(p.isBestSeller);
      if (activeTab === 'offers') return Boolean(p.originalPrice && p.originalPrice > p.price);
      return Boolean(p.isFeatured);
    })
    .slice(0, 4);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    setNewsletterMsg(null);
    try {
      const res = await api.post<{ message: string }>('/newsletter', { email: newsletterEmail });
      setNewsletterMsg({ type: 'ok', text: res.data.message });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg({ type: 'err', text: extractApiError(err) });
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative h-[78vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-[#141413]">
        <ResilientImage
          src="/media/hero_editorial_runway_1794753407569.jpg"
          alt="LUMI STORE Autumn-Winter architectural tailoring collection"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15" />

        <div className="absolute inset-0 max-w-[1440px] mx-auto px-6 sm:px-10 flex flex-col justify-end pb-14 sm:pb-20">
          <div className="max-w-xl text-[#FAF9F6]">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E7E3DA] mb-3">
              Autumn / Winter Atelier Collection
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl font-medium tracking-tight leading-[1.05] mb-4">
              Discover Your Style
            </h1>
            <p className="text-sm sm:text-base text-[#E7E3DA] leading-relaxed max-w-md mb-8">
              Architectural outerwear, pure mulberry silk, and handcrafted Italian leather essentials cut with timeless restraint.
            </p>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-3 px-8 py-3.5 bg-[#FAF9F6] text-[#141413] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E7E3DA] transition-colors"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Curated Showcase: New Arrivals / Best Sellers / Special Offers / Featured */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E7E3DA] pb-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Curated Editions</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#141413]">
              Seasonal Highlights
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'new', label: 'New Arrivals' },
                { id: 'bestsellers', label: 'Best Sellers' },
                { id: 'offers', label: 'Special Offers' },
                { id: 'featured', label: 'Featured' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs uppercase tracking-[0.1em] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-[#141413] text-[#FAF9F6]'
                    : 'bg-[#F3F1EC] text-[#57534E] hover:text-[#141413]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-[#EFECE6] mb-3.5" />
                <div className="h-3 w-24 bg-[#EFECE6] mb-2" />
                <div className="h-4 w-48 bg-[#EFECE6] mb-2" />
                <div className="h-4 w-20 bg-[#EFECE6]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-7 py-3 border border-[#141413] text-[#141413] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#141413] hover:text-[#FAF9F6] transition-colors"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 3. Women's & Men's Editorial Collections */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Link
            to="/catalog?category=Women%27s%20Clothing"
            className="group relative aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-[#F3F1EC]"
          >
            <ResilientImage
              src="/media/editorial_womens_collection_1794753410673.jpg"
              alt="LUMI STORE Women's Fashion Collection"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-[#FAF9F6]">
              <p className="text-xs uppercase tracking-[0.16em] text-[#E7E3DA] mb-1.5">Womenswear</p>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium mb-3">Women&apos;s Fashion</h3>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] border-b border-[#FAF9F6] pb-1">
                Explore Collection <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/catalog?category=Men%27s%20Clothing"
            className="group relative aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-[#F3F1EC]"
          >
            <ResilientImage
              src="/media/editorial_mens_collection_1794753408863.jpg"
              alt="LUMI STORE Men's Fashion Collection"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-[#FAF9F6]">
              <p className="text-xs uppercase tracking-[0.16em] text-[#E7E3DA] mb-1.5">Menswear</p>
              <h3 className="font-editorial text-3xl sm:text-4xl font-medium mb-3">Men&apos;s Fashion</h3>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] border-b border-[#FAF9F6] pb-1">
                Explore Collection <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. Footwear, Bags & Special Offers Banner */}
      <section className="bg-[#F3F1EC] border-y border-[#E7E3DA]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#8C7355] font-medium">
              Archive &amp; Private Offers
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141413] leading-tight">
              Handcrafted Leather &amp; Seasonal Savings
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              Discover Tuscan calfskin footwear, structured French pebble-grain bags, and up to 20% off select virgin wool outerwear while studio quantities remain.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/catalog?offer=true"
                className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927] transition-colors"
              >
                Shop Special Offers
              </Link>
              <Link
                to="/catalog?category=Bags"
                className="px-6 py-3 border border-[#141413] text-[#141413] text-xs uppercase tracking-[0.12em] font-medium hover:bg-white transition-colors"
              >
                Leather Goods
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Link to="/catalog?category=Shoes" className="group block bg-white p-4 border border-[#E7E3DA]">
              <div className="aspect-[4/3] overflow-hidden bg-[#F3F1EC] mb-3">
                <ResilientImage
                  src="/media/product_leather_chelsea_boots_1794753413005.jpg"
                  alt="Handcrafted leather footwear"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#141413]">Artisanal Footwear</span>
                <ArrowRight className="w-4 h-4 text-[#57534E]" />
              </div>
            </Link>
            <Link to="/catalog?category=Bags" className="group block bg-white p-4 border border-[#E7E3DA]">
              <div className="aspect-[4/3] overflow-hidden bg-[#F3F1EC] mb-3">
                <ResilientImage
                  src="/media/product_leather_tote_bag_1794753412210.jpg"
                  alt="Structured leather handbags"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#141413]">Architectural Bags</span>
                <ArrowRight className="w-4 h-4 text-[#57534E]" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Client Testimonials */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-24">
        <div className="mb-12 max-w-xl">
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Client Perspectives</p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#141413]">
            Worn Across Every Season
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              quote:
                'I replaced three fast-fashion coats with the Belted Virgin Wool Trench. After two winters of daily commutes in Paris, the drape and seams look untouched.',
              name: 'Claire Laurent',
              role: 'Architectural Curator, Paris',
            },
            {
              quote:
                'Finding unstructured menswear tailoring that holds its line during travel was always difficult. The Charcoal Cashmere Overcoat packs flat and wears effortlessly.',
              name: 'Marcus Lindqvist',
              role: 'Creative Director, Stockholm',
            },
            {
              quote:
                'The Pebble Leather Tote carries my studio sketchbook and laptop daily without sagging. The brushed brass hardware has developed a quiet, warm character.',
              name: 'Hannah Cho',
              role: 'Industrial Designer, New York',
            },
          ].map((item) => (
            <blockquote
              key={item.name}
              className="bg-white border border-[#E7E3DA] p-8 flex flex-col justify-between gap-6"
            >
              <p className="text-sm sm:text-[15px] text-[#141413] leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </p>
              <footer className="pt-4 border-t border-[#E7E3DA]">
                <p className="text-sm font-semibold text-[#141413]">{item.name}</p>
                <p className="text-xs text-[#57534E] mt-0.5">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 6. Newsletter Subscription */}
      <section className="border-t border-[#E7E3DA] bg-white">
        <div className="max-w-2xl mx-auto px-6 py-16 sm:py-20 text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">The LUMI Journal</p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#141413] mb-3">
            Receive Private Collection Previews
          </h2>
          <p className="text-sm text-[#57534E] mb-8">
            Early access to limited atelier runs, restock dispatches, and seasonal lookbooks.
          </p>

          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Newsletter email address"
              className="flex-1 px-4 py-3 border border-[#D4CFC4] bg-[#FAF9F6] text-sm text-[#141413] placeholder:text-[#8C877E] focus:outline-none focus:border-[#141413]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927] transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>

          {newsletterMsg && (
            <p
              className={`mt-4 text-xs flex items-center justify-center gap-1.5 ${
                newsletterMsg.type === 'ok' ? 'text-[#166534]' : 'text-[#B91C1C]'
              }`}
            >
              {newsletterMsg.type === 'ok' && <Check className="w-3.5 h-3.5" />}
              <span>{newsletterMsg.text}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}