import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  const { wishlistItems } = useCart();

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 sm:py-14">
      <div className="border-b border-[#E7E3DA] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Curated Selection</p>
          <h1 className="font-editorial text-4xl font-medium text-[#141413]">Saved Wishlist</h1>
        </div>
        <p className="text-xs uppercase tracking-[0.1em] text-[#57534E] tabular-nums">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'Piece' : 'Pieces'}
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="bg-white border border-[#E7E3DA] py-20 px-6 text-center max-w-2xl mx-auto">
          <Heart className="w-10 h-10 text-[#A8A29E] mx-auto mb-4" strokeWidth={1.3} />
          <h2 className="font-editorial text-3xl text-[#141413] mb-2">No Saved Pieces Yet</h2>
          <p className="text-sm text-[#57534E] mb-7">
            Save pieces from the collection to compare silhouettes and revisit them anytime across sessions.
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-7 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927]"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {wishlistItems.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
