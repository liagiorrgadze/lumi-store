import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';

const CATEGORIES = [
  'All',
  "Women's Clothing",
  "Men's Clothing",
  'Shoes',
  'Bags',
  'Accessories',
] as const;

const SIZES = ['All', 'XS', 'S', 'M', 'L', 'XL', '38', '39', '40', '41', '42', '43', '44', 'One Size'];
const COLORS = ['All', 'Obsidian', 'Camel', 'Ivory', 'Charcoal', 'Taupe', 'Espresso', 'Oatmeal', 'Flax'];

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';
  const size = searchParams.get('size') || 'All';
  const color = searchParams.get('color') || 'All';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const offerOnly = searchParams.get('offer') === 'true';

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (category !== 'All') params.category = category;
    if (search) params.search = search;
    if (size !== 'All') params.size = size;
    if (color !== 'All') params.color = color;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;
    if (offerOnly) params.offer = 'true';

    api
      .get<{ products: Product[] }>('/products', { params })
      .then((res) => setProducts(res.data.products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, search, size, color, minPrice, maxPrice, sort, offerOnly]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const hasActiveFilters =
    category !== 'All' ||
    Boolean(search) ||
    size !== 'All' ||
    color !== 'All' ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    offerOnly;

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 sm:py-14">
      {/* Page Header */}
      <div className="border-b border-[#E7E3DA] pb-8 mb-8">
        <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Collection</p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#141413]">
            {offerOnly ? 'Special Offers' : category === 'All' ? 'All Pieces' : category}
          </h1>
          <p className="text-xs uppercase tracking-[0.1em] text-[#57534E] tabular-nums">
            {products.length} {products.length === 1 ? 'Piece' : 'Pieces'} Available
          </p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => updateParam('category', cat)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.1em] font-medium transition-colors whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-[#141413] text-[#FAF9F6]'
                : 'bg-[#F3F1EC] text-[#57534E] hover:text-[#141413]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search, Filter Toggle & Sort Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('search', localSearch.trim());
          }}
          className="flex items-center border border-[#D4CFC4] bg-white px-3.5 py-2.5 w-full lg:max-w-sm"
        >
          <Search className="w-4 h-4 text-[#57534E] mr-2.5 shrink-0" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full text-sm text-[#141413] placeholder:text-[#8C877E] focus:outline-none bg-transparent"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch('');
                updateParam('search', '');
              }}
              className="text-[#8C877E] hover:text-[#141413] ml-2"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border text-xs uppercase tracking-[0.1em] font-medium transition-colors whitespace-nowrap ${
              filtersOpen
                ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                : 'border-[#D4CFC4] bg-white text-[#141413] hover:border-[#141413]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <button
            type="button"
            onClick={() => updateParam('offer', offerOnly ? 'false' : 'true')}
            className={`px-4 py-2.5 border text-xs uppercase tracking-[0.1em] font-medium transition-colors whitespace-nowrap ${
              offerOnly
                ? 'border-[#8C7355] bg-[#8C7355] text-white'
                : 'border-[#D4CFC4] bg-white text-[#141413] hover:border-[#141413]'
            }`}
          >
            On Sale Only
          </button>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="px-4 py-2.5 border border-[#D4CFC4] bg-white text-xs uppercase tracking-[0.08em] font-medium text-[#141413] focus:outline-none focus:border-[#141413]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs text-[#57534E] underline hover:text-[#141413] px-2"
            >
              Reset All
            </button>
          )}
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="bg-white border border-[#E7E3DA] p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#57534E] mb-2">Size</label>
            <select
              value={size}
              onChange={(e) => updateParam('size', e.target.value)}
              className="w-full px-3 py-2 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Sizes' : s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#57534E] mb-2">Color</label>
            <select
              value={color}
              onChange={(e) => updateParam('color', e.target.value)}
              className="w-full px-3 py-2 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
            >
              {COLORS.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Colors' : c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#57534E] mb-2">Min Price ($)</label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => updateParam('minPrice', e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 border border-[#D4CFC4] bg-[#FAF9F6] text-sm tabular-nums focus:outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#57534E] mb-2">Max Price ($)</label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              placeholder="1500"
              className="w-full px-3 py-2 border border-[#D4CFC4] bg-[#FAF9F6] text-sm tabular-nums focus:outline-none focus:border-[#141413]"
            />
          </div>
        </div>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-[#EFECE6] mb-3.5" />
              <div className="h-3 w-24 bg-[#EFECE6] mb-2" />
              <div className="h-4 w-48 bg-[#EFECE6] mb-2" />
              <div className="h-4 w-20 bg-[#EFECE6]" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-[#E7E3DA] py-20 px-6 text-center">
          <p className="font-editorial text-3xl text-[#141413] mb-2">No pieces match your selection</p>
          <p className="text-sm text-[#57534E] mb-6">
            Adjust your size, color, or price filters to view more items from our collection.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927]"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
