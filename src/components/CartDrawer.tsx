import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart, FREE_SHIPPING_THRESHOLD } from '../context/CartContext';
import { ResilientImage } from './ResilientImage';

export function CartDrawer() {
  const {
    cartItems,
    cartCount,
    subtotal,
    deliveryCost,
    total,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
  } = useCart();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        className="relative z-10 w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E7E3DA] shadow-2xl"
        aria-label="Shopping Bag"
      >
        <div className="px-6 py-5 border-b border-[#E7E3DA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="font-editorial text-2xl font-medium text-[#141413]">Shopping Bag</h2>
            <span className="text-xs text-[#57534E] tabular-nums">({cartCount})</span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-2 text-[#57534E] hover:text-[#141413] transition-colors"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cartItems.length > 0 && (
          <div className="px-6 py-3 bg-[#F3F1EC] border-b border-[#E7E3DA]">
            <p className="text-xs text-[#141413] mb-2">
              {remainingForFreeShipping === 0
                ? 'Complimentary express shipping unlocked.'
                : `Add $${remainingForFreeShipping.toFixed(2)} more for complimentary express shipping.`}
            </p>
            <div className="h-1 bg-[#E7E3DA] w-full overflow-hidden">
              <div
                className="h-full bg-[#141413] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Itemized List */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#A8A29E] mb-4" strokeWidth={1.3} />
              <p className="font-editorial text-2xl text-[#141413] mb-2">Your bag is empty</p>
              <p className="text-sm text-[#57534E] max-w-xs mb-6">
                Explore our curated collection of tailored outerwear, silk dresses, and leather goods.
              </p>
              <Link
                to="/catalog"
                onClick={closeCart}
                className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.1em] font-medium hover:bg-[#2A2927] transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 pb-6 border-b border-[#E7E3DA] last:border-0">
                <Link
                  to={`/product/${item.product.id}`}
                  onClick={closeCart}
                  className="w-20 h-26 bg-[#F3F1EC] shrink-0 overflow-hidden"
                >
                  <ResilientImage
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.product.id}`}
                        onClick={closeCart}
                        className="text-sm font-medium text-[#141413] hover:text-[#8C7355] transition-colors line-clamp-2"
                      >
                        {item.product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#8C877E] hover:text-[#141413] p-1 shrink-0"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#57534E] mt-1">
                      Size: {item.size} <span aria-hidden="true">·</span> Color: {item.color}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#D4CFC4] bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="w-7 h-7 flex items-center justify-center text-[#141413] disabled:opacity-30 hover:bg-[#F3F1EC]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stockQuantity}
                        className="w-7 h-7 flex items-center justify-center text-[#141413] disabled:opacity-30 hover:bg-[#F3F1EC]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right tabular-nums">
                      <p className="text-sm font-medium text-[#141413]">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-[#8C877E]">${item.product.price.toFixed(2)} each</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Actions */}
        {cartItems.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E7E3DA] bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#141413]">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#57534E]">
                <span>Delivery</span>
                <span className="tabular-nums text-[#141413]">
                  {deliveryCost === 0 ? 'Complimentary' : `$${deliveryCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E7E3DA] font-semibold text-[#141413]">
                <span>Estimated Total</span>
                <span className="tabular-nums">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={closeCart}
                className="py-3 text-center border border-[#141413] text-[#141413] text-xs uppercase tracking-[0.1em] font-medium hover:bg-[#F3F1EC] transition-colors"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={closeCart}
                className="py-3 text-center bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.1em] font-medium hover:bg-[#2A2927] transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
