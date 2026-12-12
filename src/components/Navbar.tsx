import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Heart, User, ShoppingBag, Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { user } = useAuth();
  const { cartCount, wishlistItems, openCart, notice, clearNotice } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/catalog?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/catalog');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E7E3DA]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 -ml-2 text-[#141413] hover:text-[#8C7355] transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              to="/"
              className="font-editorial text-2xl sm:text-[26px] font-semibold tracking-[0.14em] text-[#141413] whitespace-nowrap shrink-0"
            >
              LUMI STORE
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-[0.06em] uppercase text-[#57534E]">
            <Link
              to="/catalog"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
            >
              Catalog
            </Link>
            <Link
              to="/catalog?category=Women%27s%20Clothing"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
            >
              Women
            </Link>
            <Link
              to="/catalog?category=Men%27s%20Clothing"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
            >
              Men
            </Link>
            <Link
              to="/catalog?category=Shoes"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
            >
              Footwear &amp; Leather
            </Link>
            <Link
              to="/catalog?offer=true"
              className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#141413]"
            >
              Special Offers
            </Link>
          </nav>

          {/* Zone 3: Utility Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-[#141413] hover:text-[#8C7355] transition-colors whitespace-nowrap shrink-0"
              aria-label="Search catalog"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <Link
              to="/wishlist"
              className="relative p-2 text-[#141413] hover:text-[#8C7355] transition-colors shrink-0"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {wishlistItems.length > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-[#141413] text-[#FAF9F6] text-[10px] font-medium tabular-nums">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#141413] border border-[#D4CFC4] hover:border-[#141413] transition-colors whitespace-nowrap shrink-0"
                title="Admin Dashboard"
              >
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>Admin</span>
              </Link>
            )}

            <Link
              to={user ? '/account' : '/login'}
              className="p-2 text-[#141413] hover:text-[#8C7355] transition-colors flex items-center gap-1.5 shrink-0"
              aria-label={user ? 'My account' : 'Sign in'}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {user && (
                <span className="hidden xl:inline text-xs font-medium text-[#57534E] whitespace-nowrap">
                  {user.firstName}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative p-2 text-[#141413] hover:text-[#8C7355] transition-colors flex items-center gap-1.5 shrink-0"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span className="text-xs font-medium tabular-nums">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E7E3DA] bg-[#FAF9F6]">
            <form onSubmit={handleSearchSubmit} className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 flex items-center gap-3">
              <Search className="w-4 h-4 text-[#57534E] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coats, silk dresses, leather bags, or SKU..."
                autoFocus
                className="w-full bg-transparent text-sm text-[#141413] placeholder:text-[#8C877E] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-wider uppercase hover:bg-[#2A2927] transition-colors whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#57534E] hover:text-[#141413]"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E7E3DA] bg-[#FAF9F6] px-4 py-6 space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 border border-[#D4CFC4] bg-white px-3 py-2">
              <Search className="w-4 h-4 text-[#57534E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search collection..."
                className="w-full text-sm focus:outline-none"
              />
            </form>
            <div className="flex flex-col space-y-3 text-sm font-medium uppercase tracking-wider text-[#141413]">
              <Link to="/catalog" onClick={() => setMobileMenuOpen(false)} className="py-1.5 border-b border-[#E7E3DA]">
                All Catalog
              </Link>
              <Link
                to="/catalog?category=Women%27s%20Clothing"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 border-b border-[#E7E3DA]"
              >
                Women&apos;s Clothing
              </Link>
              <Link
                to="/catalog?category=Men%27s%20Clothing"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 border-b border-[#E7E3DA]"
              >
                Men&apos;s Clothing
              </Link>
              <Link
                to="/catalog?category=Shoes"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 border-b border-[#E7E3DA]"
              >
                Shoes
              </Link>
              <Link
                to="/catalog?category=Bags"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 border-b border-[#E7E3DA]"
              >
                Bags
              </Link>
              <Link
                to="/catalog?category=Accessories"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 border-b border-[#E7E3DA]"
              >
                Accessories
              </Link>
              <Link
                to="/catalog?offer=true"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 border-b border-[#E7E3DA]"
              >
                Special Offers
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-[#8C7355] font-semibold"
                >
                  Admin Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Non-intrusive Store Notification Toast */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm bg-[#141413] text-[#FAF9F6] px-5 py-3.5 shadow-lg flex items-center justify-between gap-4 border border-[#2C2B28]">
          <span className="text-xs sm:text-sm leading-snug">{notice}</span>
          <button
            type="button"
            onClick={clearNotice}
            className="text-[#A8A29E] hover:text-white shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}
