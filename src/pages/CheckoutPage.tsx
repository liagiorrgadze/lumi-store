import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, ArrowLeft } from 'lucide-react';
import { api, extractApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Order } from '../types';
import { ResilientImage } from '../components/ResilientImage';

export function CheckoutPage() {
  const { user } = useAuth();
  const { cartItems, subtotal, deliveryCost, total, clearLocalCartAfterOrder } = useCart();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFirstName((prev) => prev || user.firstName);
      setLastName((prev) => prev || user.lastName);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
      setCountry((prev) => prev || user.country);
      setCity((prev) => prev || user.city);
      setDeliveryAddress((prev) => prev || user.address);
    }
  }, [user]);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl font-medium text-[#141413] mb-3">Your Bag is Empty</h1>
        <p className="text-sm text-[#57534E] mb-8">Add pieces to your shopping bag before proceeding to checkout.</p>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 px-7 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em]"
        >
          <ArrowLeft className="w-4 h-4" /> Explore Collection
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await api.post<{ order: Order }>('/orders', {
        firstName,
        lastName,
        email,
        phone,
        country,
        city,
        deliveryAddress,
        deliveryInstructions,
        items: cartItems.map((i) => ({
          productId: i.productId,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
      });
      clearLocalCartAfterOrder();
      navigate(`/order-confirmation/${res.data.order.orderNumber}`, {
        state: { order: res.data.order },
      });
    } catch (err) {
      setError(extractApiError(err, 'Unable to place order. Please review your details and stock availability.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 sm:py-14">
      <div className="border-b border-[#E7E3DA] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Secure Atelier Checkout</p>
          <h1 className="font-editorial text-4xl font-medium text-[#141413]">Delivery &amp; Order Review</h1>
        </div>
        <Link to="/cart" className="text-xs uppercase tracking-[0.1em] text-[#57534E] hover:text-[#141413] underline">
          Edit Shopping Bag
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Customer Shipping Form */}
        <div className="lg:col-span-7 bg-white border border-[#E7E3DA] p-6 sm:p-8 space-y-6">
          <h2 className="font-editorial text-2xl font-medium text-[#141413] border-b border-[#E7E3DA] pb-3">
            Client &amp; Delivery Details
          </h2>

          {error && (
            <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                First Name *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (212) 555-0190"
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                Country *
              </label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="United States"
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="New York"
                className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
              Delivery Address *
            </label>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Street address, apartment, or suite"
              className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1.5">
              Additional Delivery Instructions (Optional)
            </label>
            <textarea
              rows={3}
              value={deliveryInstructions}
              onChange={(e) => setDeliveryInstructions(e.target.value)}
              placeholder="Door code, concierge notes, or preferred courier window..."
              className="w-full px-3.5 py-2.5 border border-[#D4CFC4] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#141413]"
            />
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E7E3DA] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-editorial text-2xl font-medium text-[#141413] border-b border-[#E7E3DA] pb-3">
            Order Summary
          </h2>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.id} className="flex gap-3.5 items-center">
                <div className="w-16 aspect-[3/4] bg-[#F3F1EC] shrink-0 overflow-hidden">
                  <ResilientImage
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#141413] truncate">{item.product.name}</p>
                  <p className="text-xs text-[#57534E]">
                    {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-medium text-[#141413] tabular-nums shrink-0">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E7E3DA] pt-4 space-y-2.5 text-sm">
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
            <div className="flex justify-between pt-3 border-t border-[#E7E3DA] text-base font-semibold text-[#141413]">
              <span>Total Due</span>
              <span className="tabular-nums">${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#2A2927] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{submitting ? 'Confirming Order...' : 'Confirm & Place Order'}</span>
          </button>

          <p className="text-[11px] text-[#8C877E] text-center leading-relaxed">
            Inventory is verified and reserved atomically upon confirmation. Cash on Delivery &amp; Atelier Invoice supported.
          </p>
        </aside>
      </form>
    </div>
  );
}
