import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';
import { ResilientImage } from '../components/ResilientImage';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const stateOrder = (location.state as { order?: Order } | null)?.order;

  const [order, setOrder] = useState<Order | null>(stateOrder || null);
  const [loading, setLoading] = useState(!stateOrder);

  useEffect(() => {
    if (stateOrder || !orderNumber) return;
    api
      .get<{ order: Order }>(`/orders/track/${orderNumber}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderNumber, stateOrder]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center text-sm text-[#57534E]">
        Loading order receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl text-[#141413] mb-3">Order Not Found</h1>
        <p className="text-sm text-[#57534E] mb-8">We could not locate an order with reference {orderNumber}.</p>
        <Link
          to="/catalog"
          className="inline-block px-7 py-3 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em]"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-14 sm:py-20">
      <div className="bg-white border border-[#E7E3DA] p-8 sm:p-10 space-y-8">
        <div className="text-center border-b border-[#E7E3DA] pb-8">
          <CheckCircle2 className="w-10 h-10 text-[#166534] mx-auto mb-4" strokeWidth={1.5} />
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-2">Order Confirmed</p>
          <h1 className="font-editorial text-4xl font-medium text-[#141413] mb-2">
            Thank You, {order.firstName}
          </h1>
          <p className="text-sm text-[#57534E]">
            Your order <span className="font-mono font-medium text-[#141413]">{order.orderNumber}</span> has been
            received and is currently <span className="font-medium text-[#141413]">{order.status}</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-b border-[#E7E3DA] pb-8">
          <div>
            <h2 className="text-xs uppercase tracking-[0.12em] text-[#57534E] mb-2">Delivery Address</h2>
            <p className="font-medium text-[#141413]">
              {order.firstName} {order.lastName}
            </p>
            <p className="text-[#57534E]">{order.deliveryAddress}</p>
            <p className="text-[#57534E]">
              {order.city}, {order.country}
            </p>
            <p className="text-[#57534E] mt-1 tabular-nums">{order.phone}</p>
            {order.deliveryInstructions && (
              <p className="text-xs text-[#8C7355] mt-2">Note: {order.deliveryInstructions}</p>
            )}
          </div>

          <div>
            <h2 className="text-xs uppercase tracking-[0.12em] text-[#57534E] mb-2">Order Metadata</h2>
            <p className="text-[#57534E]">
              Reference: <span className="font-mono text-[#141413]">{order.orderNumber}</span>
            </p>
            <p className="text-[#57534E]">
              Email: <span className="text-[#141413]">{order.email}</span>
            </p>
            <p className="text-[#57534E]">
              Placed: <span className="text-[#141413] tabular-nums">{new Date(order.createdAt).toLocaleString()}</span>
            </p>
          </div>
        </div>

        <div className="space-y-4 border-b border-[#E7E3DA] pb-8">
          <h2 className="text-xs uppercase tracking-[0.12em] text-[#57534E]">Items Purchased</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <div className="w-16 aspect-[3/4] bg-[#F3F1EC] shrink-0 overflow-hidden">
                <ResilientImage src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#141413] truncate">{item.productName}</p>
                <p className="text-xs text-[#57534E]">
                  {item.size} · {item.color} · Qty {item.quantity} · <span className="font-mono">{item.sku}</span>
                </p>
              </div>
              <p className="text-sm font-medium text-[#141413] tabular-nums">
                ${(item.unitPrice * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-[#57534E]">
            <span>Subtotal</span>
            <span className="tabular-nums text-[#141413]">${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[#57534E]">
            <span>Express Delivery</span>
            <span className="tabular-nums text-[#141413]">
              {order.deliveryCost === 0 ? 'Complimentary' : `$${order.deliveryCost.toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between pt-3 border-t border-[#E7E3DA] text-base font-semibold text-[#141413]">
            <span>Total Paid</span>
            <span className="tabular-nums">${order.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Link
            to="/catalog"
            className="flex-1 py-3.5 text-center bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927] inline-flex items-center justify-center gap-2"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          {user && (
            <Link
              to="/account"
              className="flex-1 py-3.5 text-center border border-[#141413] text-[#141413] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#F3F1EC]"
            >
              View Order History
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
