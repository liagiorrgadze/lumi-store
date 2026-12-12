import { Link } from 'react-router-dom';
import { Instagram, Globe, Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#141413] text-[#FAF9F6] border-t border-[#272624]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        <div className="space-y-4">
          <Link to="/" className="font-editorial text-2xl font-semibold tracking-[0.14em] text-[#FAF9F6] block">
            LUMI STORE
          </Link>
          <p className="text-sm text-[#A8A29E] leading-relaxed max-w-xs">
            Architectural tailoring, natural Italian textiles, and quiet luxury silhouettes crafted for an enduring wardrobe.
          </p>
          <div className="flex items-center gap-4 pt-2 text-[#A8A29E]">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LUMI STORE Instagram"
              className="hover:text-[#FAF9F6] transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://lumistore.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LUMI STORE Journal"
              className="hover:text-[#FAF9F6] transition-colors"
            >
              <Globe className="w-4 h-4" />
            </a>
            <a
              href="mailto:atelier@lumistore.com"
              aria-label="Email LUMI STORE"
              className="hover:text-[#FAF9F6] transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-[#A8A29E] mb-4">Collections</h3>
          <ul className="space-y-2.5 text-sm text-[#E7E3DA]">
            <li>
              <Link to="/catalog?category=Women%27s%20Clothing" className="hover:text-white transition-colors">
                Women&apos;s Clothing
              </Link>
            </li>
            <li>
              <Link to="/catalog?category=Men%27s%20Clothing" className="hover:text-white transition-colors">
                Men&apos;s Clothing
              </Link>
            </li>
            <li>
              <Link to="/catalog?category=Shoes" className="hover:text-white transition-colors">
                Footwear
              </Link>
            </li>
            <li>
              <Link to="/catalog?category=Bags" className="hover:text-white transition-colors">
                Leather Bags
              </Link>
            </li>
            <li>
              <Link to="/catalog?category=Accessories" className="hover:text-white transition-colors">
                Accessories
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-[#A8A29E] mb-4">Client Services</h3>
          <ul className="space-y-2.5 text-sm text-[#E7E3DA]">
            <li>
              <Link to="/account" className="hover:text-white transition-colors">
                My Account &amp; Orders
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-white transition-colors">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-white transition-colors">
                Shopping Bag
              </Link>
            </li>
            <li>
              <Link to="/catalog?offer=true" className="hover:text-white transition-colors">
                Seasonal Offers
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-[#A8A29E] mb-4">Flagship Atelier</h3>
          <ul className="space-y-3 text-sm text-[#E7E3DA]">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#A8A29E] shrink-0 mt-0.5" />
              <span>48 Mercer Street, SoHo, New York, NY 10013</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#A8A29E] shrink-0" />
              <span className="tabular-nums">+1 (212) 555-0188</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#A8A29E] shrink-0" />
              <span>atelier@lumistore.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#272624]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A8A29E]">
          <span>&copy; {new Date().getFullYear()} LUMI STORE. All rights reserved.</span>
          <span>Complimentary express shipping on orders over $250.</span>
        </div>
      </div>
    </footer>
  );
}
