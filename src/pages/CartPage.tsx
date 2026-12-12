import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart, FREE_SHIPPING_THRESHOLD } from '../context/CartContext';
import { ResilientImage } from '../components/ResilientImage';

export function CartPage() {
  const { cartItems, subtotal, deliveryCost, total, updateCartQuantity, removeFromCart } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <ShoppingBag className="w-12 h-12 text-[#A8A29E] mx-auto mb-5" strokeWidth={1.2} />
        <h1 className="font-editorial text-4xl font-medium text-[#141413] mb-3">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-[#57534E] mb-8">
          Explore our latest tailored outerwear, silk dresses, footwear, and leather goods.
        </p>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927]"
        >
          <span>Browse Collection</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 sm:py-14">
      <div className="border-b border-[#E7E3DA] pb-6 mb-10">
        <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Review Selection</p>
        <h1 className="font-editorial text-4xl font-medium text-[#141413]">Shopping Bag</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-8 space-y-6">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E7E3DA] p-5 sm:p-6 flex flex-col sm:flex-row gap-6 items-start"
            >
              <Link to={`/product/${item.product.id}`} className="w-28 aspect-[3/4] bg-[#F3F1EC] shrink-0 overflow-hidden">
                <ResilientImage
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </Link>

              <div className="flex-1 w-full flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#57534E] mb-1">
                      {item.product.category} <span aria-hidden="true">·</span> {item.product.sku}
                    </p>
                    <Link
                      to={`/product/${item.product.id}`}
                      className="text-base font-medium text-[#141413] hover:text-[#8C7355]"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-[#57534E] mt-1.5">
                      Size: <span className="text-[#141413] font-medium">{item.size}</span>{' '}
                      <span aria-hidden="true">·</span> Color:{' '}
                      <span className="text-[#141413] font-medium">{item.color}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-[#8C877E] hover:text-[#B91C1C] transition-colors p-1"
                    aria-label={`Remove ${item.product.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E7E3DA]">
                  <div className="inline-flex items-center border border-[#D4CFC4] bg-[#FAF9F6]">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="w-9 h-9 flex items-center justify-center disabled:opacity-30 hover:bg-[#EFECE6]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.product.stockQuantity}
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="w-9 h-9 flex items-center justify-center disabled:opacity-30 hover:bg-[#EFECE6]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-base font-semibold text-[#141413]">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                    <p className="text-xs text-[#8C877E]">${item.product.price.toFixed(2)} unit price</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#E7E3DA] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-editorial text-2xl font-medium text-[#141413] border-b border-[#E7E3DA] pb-4">
            Order Summary
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-[#57534E]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#141413]">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Express Delivery</span>
              <span className="tabular-nums text-[#141413]">
                {deliveryCost === 0 ? 'Complimentary' : `$${deliveryCost.toFixed(2)}`}
              </span>
            </div>
            {subtotal < FREE_SHIPPING_THRESHOLD && (
              <p className="text-xs text-[#8C7355]">
                Add ${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for complimentary delivery.
              </p>
            )}
            <div className="flex justify-between pt-4 border-t border-[#E7E3DA] text-base font-semibold text-[#141413]">
              <span>Total</span>
              <span className="tabular-nums">${total.toFixed(2)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="block w-full py-3.5 text-center bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2A2927] transition-colors"
          >
            Proceed to Checkout
          </Link>
          <Link
            to="/catalog"
            className="block w-full py-3 text-center border border-[#D4CFC4] text-[#141413] text-xs uppercase tracking-[0.12em] font-medium hover:border-[#141413] transition-colors"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
