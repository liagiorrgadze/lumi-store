import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Minus, Plus, Star, Check, AlertCircle, ArrowLeft } from 'lucide-react';
import { api, extractApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Product, Review } from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setActiveImageIdx(0);
    setQuantity(1);
    setCartError(null);
    window.scrollTo(0, 0);

    api
      .get<{ product: Product; reviews: Review[]; related: Product[] }>(`/products/${id}`)
      .then((res) => {
        setProduct(res.data.product);
        setReviews(res.data.reviews);
        setRelated(res.data.related);
        setSelectedSize(res.data.product.sizes[0] || '');
        setSelectedColor(res.data.product.colors[0]?.name || '');
      })
      .catch((err) => setError(extractApiError(err, 'Product not found')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 aspect-[3/4] bg-[#EFECE6]" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-32 bg-[#EFECE6]" />
            <div className="h-10 w-3/4 bg-[#EFECE6]" />
            <div className="h-6 w-28 bg-[#EFECE6]" />
            <div className="h-24 w-full bg-[#EFECE6]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[#141413] mb-3">Piece Not Found</h1>
        <p className="text-sm text-[#57534E] mb-8">{error || 'This product is no longer available.'}</p>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em]"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Catalog
        </Link>
      </div>
    );
  }

  const outOfStock = product.stockQuantity <= 0;
  const hasDiscount = Boolean(product.originalPrice && product.originalPrice > product.price);
  const discountPct = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;
  const wished = isInWishlist(product.id);

  const handleAddToCart = async () => {
    setCartError(null);
    if (outOfStock) {
      setCartError('This item is currently out of stock.');
      return;
    }
    if (!selectedSize || !selectedColor) {
      setCartError('Please select both a size and a color.');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product, selectedSize, selectedColor, quantity);
    } catch (err) {
      setCartError(err instanceof Error ? err.message : 'Unable to add to bag');
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    setReviewMsg(null);
    try {
      const res = await api.post<{ review: Review }>(`/products/${product.id}/reviews`, {
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviews((prev) => [res.data.review, ...prev]);
      setReviewTitle('');
      setReviewComment('');
      setRating(5);
      setReviewMsg('Thank you. Your review has been published.');
    } catch (err) {
      setReviewMsg(extractApiError(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 sm:py-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#57534E] mb-8">
        <Link to="/" className="hover:text-[#141413]">Home</Link>
        <span>/</span>
        <Link to={`/catalog?category=${encodeURIComponent(product.category)}`} className="hover:text-[#141413]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#141413] truncate">{product.name}</span>
      </nav>

      {/* Main PDP Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`w-20 aspect-[3/4] bg-[#F3F1EC] overflow-hidden border transition-colors shrink-0 ${
                  activeImageIdx === idx ? 'border-[#141413]' : 'border-transparent hover:border-[#D4CFC4]'
                }`}
              >
                <ResilientImage src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="flex-1 aspect-[3/4] bg-[#F3F1EC] overflow-hidden">
            <ResilientImage
              src={product.images[activeImageIdx] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.1em] text-[#57534E] mb-2">
              <span>{product.category}</span>
              <span className="font-mono">SKU {product.sku}</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#141413] leading-tight mb-3">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-medium text-[#141413]">${product.price.toFixed(2)}</span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#8C877E] line-through">${product.originalPrice!.toFixed(2)}</span>
                  <span className="text-xs uppercase tracking-wider font-medium text-[#8C7355]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            {reviews.length > 0 && (
              <div className="flex items-center gap-2 mt-3 text-xs text-[#57534E]">
                <div className="flex items-center text-[#141413]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5"
                      fill={i < Math.round(product.avgRating || 5) ? '#141413' : 'none'}
                    />
                  ))}
                </div>
                <span className="tabular-nums">
                  ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            )}
          </div>

          <p className="text-sm sm:text-[15px] text-[#57534E] leading-relaxed border-y border-[#E7E3DA] py-5">
            {product.description}
          </p>

          {/* Color Selector */}
          <div>
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.1em] mb-2.5">
              <span className="text-[#57534E]">Color</span>
              <span className="font-medium text-[#141413]">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2 px-3.5 py-2 border text-xs transition-colors ${
                    selectedColor === c.name
                      ? 'border-[#141413] bg-white font-medium text-[#141413]'
                      : 'border-[#D4CFC4] bg-transparent text-[#57534E] hover:border-[#141413]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[#D4CFC4]"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.1em] mb-2.5">
              <span className="text-[#57534E]">Select Size</span>
              <span className={`font-medium ${outOfStock ? 'text-[#B91C1C]' : 'text-[#166534]'}`}>
                {outOfStock
                  ? 'Out of Stock'
                  : product.stockQuantity <= 5
                  ? `Low Stock (${product.stockQuantity} left)`
                  : `In Stock (${product.stockQuantity} available)`}
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setSelectedSize(sz)}
                  className={`py-2.5 text-xs font-medium border transition-colors ${
                    outOfStock
                      ? 'border-[#E7E3DA] text-[#A8A29E] bg-[#F3F1EC] cursor-not-allowed line-through'
                      : selectedSize === sz
                      ? 'border-[#141413] bg-[#141413] text-[#FAF9F6]'
                      : 'border-[#D4CFC4] bg-white text-[#141413] hover:border-[#141413]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Add to Cart + Wishlist */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <div className="inline-flex items-center border border-[#D4CFC4] bg-white">
                <button
                  type="button"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-12 flex items-center justify-center text-[#141413] disabled:opacity-30 hover:bg-[#F3F1EC]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= product.stockQuantity}
                  onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                  className="w-11 h-12 flex items-center justify-center text-[#141413] disabled:opacity-30 hover:bg-[#F3F1EC]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock || adding}
                onClick={handleAddToCart}
                className="flex-1 h-12 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2A2927] transition-colors disabled:bg-[#A8A29E] disabled:cursor-not-allowed"
              >
                {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Bag'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className="w-12 h-12 border border-[#D4CFC4] bg-white flex items-center justify-center text-[#141413] hover:border-[#141413] transition-colors"
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className="w-4 h-4" fill={wished ? '#141413' : 'none'} />
              </button>
            </div>

            {cartError && (
              <p className="text-xs text-[#B91C1C] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{cartError}</span>
              </p>
            )}

            <div className="text-xs text-[#57534E] space-y-1 pt-2">
              <p className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#141413]" /> Complimentary express shipping on orders over $250
              </p>
              <p className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#141413]" /> 30-day atelier returns &amp; size exchanges
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 pt-14 border-t border-[#E7E3DA] grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Verified Impressions</p>
          <h2 className="font-editorial text-3xl font-medium text-[#141413] mb-4">Client Reviews</h2>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E7E3DA] p-6 space-y-4 mt-6">
              <h3 className="text-sm font-semibold text-[#141413]">Write a Review</h3>
              <div>
                <label className="block text-xs text-[#57534E] mb-1.5">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 text-[#141413]"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star className="w-4 h-4" fill={star <= rating ? '#141413' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#57534E] mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summarize fit or fabric quality"
                  className="w-full px-3 py-2 border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#57534E] mb-1">Review</label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your thoughts on sizing, tailoring, and finish..."
                  className="w-full px-3 py-2 border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2.5 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927]"
              >
                {submittingReview ? 'Submitting...' : 'Publish Review'}
              </button>
              {reviewMsg && <p className="text-xs text-[#57534E]">{reviewMsg}</p>}
            </form>
          ) : (
            <div className="bg-[#F3F1EC] p-6 mt-6">
              <p className="text-sm text-[#57534E] mb-3">Sign in to share your fit and fabric review.</p>
              <Link
                to="/login"
                className="inline-block text-xs uppercase tracking-[0.12em] font-medium text-[#141413] border-b border-[#141413] pb-0.5"
              >
                Sign In to Review
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          {reviews.length === 0 ? (
            <div className="bg-white border border-[#E7E3DA] p-8 text-center text-sm text-[#57534E]">
              No reviews yet for this piece. Be the first client to share an impression.
            </div>
          ) : (
            reviews.map((rev) => (
              <article key={rev.id} className="bg-white border border-[#E7E3DA] p-6 space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1 text-[#141413]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5" fill={i < rev.rating ? '#141413' : 'none'} />
                    ))}
                  </div>
                  <span className="text-xs text-[#8C877E] tabular-nums">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-[#141413]">{rev.title}</h4>
                <p className="text-sm text-[#57534E] leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-[#8C877E] pt-1">By {rev.authorName}</p>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E7E3DA]">
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Complete the Look</p>
          <h2 className="font-editorial text-3xl font-medium text-[#141413] mb-8">Related Pieces</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
