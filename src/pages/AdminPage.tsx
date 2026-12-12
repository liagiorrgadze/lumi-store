import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import { api, extractApiError } from '../lib/api';
import type { CategoryName, DashboardStats, Order, OrderStatus, Product } from '../types';
import { ResilientImage } from '../components/ResilientImage';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers';

interface CustomerRecord {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  phone: string;
  country: string;
  city: string;
  createdAt: string;
}

interface SubscriberRecord {
  id: number;
  email: string;
  createdAt: string;
}

const CATEGORY_OPTIONS: CategoryName[] = [
  "Women's Clothing",
  "Men's Clothing",
  'Shoes',
  'Bags',
  'Accessories',
];

const MEDIA_PRESETS = [
  '/media/product_wool_trench_1794753408295.jpg',
  '/media/product_silk_midi_dress_1794753410658.jpg',
  '/media/product_cashmere_blazer_1794753411780.jpg',
  '/media/product_mens_overcoat_1794753410677.jpg',
  '/media/product_mens_linen_shirt_1794753411240.jpg',
  '/media/product_mens_trousers_1794753411843.jpg',
  '/media/product_leather_chelsea_boots_1794753413005.jpg',
  '/media/product_leather_tote_bag_1794753412210.jpg',
  '/media/product_cashmere_scarf_sunglasses_1794753411822.jpg',
];

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formOriginalPrice, setFormOriginalPrice] = useState('');
  const [formCategory, setFormCategory] = useState<CategoryName>("Women's Clothing");
  const [formSizes, setFormSizes] = useState('XS, S, M, L');
  const [formColorName, setFormColorName] = useState('Obsidian');
  const [formColorHex, setFormColorHex] = useState('#141413');
  const [formStock, setFormStock] = useState('10');
  const [formSku, setFormSku] = useState('');
  const [formImage, setFormImage] = useState(MEDIA_PRESETS[0]);
  const [formIsNew, setFormIsNew] = useState(true);
  const [formIsBest, setFormIsBest] = useState(false);
  const [formIsFeatured, setFormIsFeatured] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadAllAdminData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [dashRes, prodRes, ordRes] = await Promise.all([
        api.get<{
          stats: DashboardStats;
          recentOrders: Order[];
          customers: CustomerRecord[];
          subscribers: SubscriberRecord[];
        }>('/orders/admin/dashboard'),
        api.get<{ products: Product[] }>('/products'),
        api.get<{ orders: Order[] }>('/orders/admin/all'),
      ]);
      setStats(dashRes.data.stats);
      setCustomers(dashRes.data.customers);
      setSubscribers(dashRes.data.subscribers);
      setProducts(prodRes.data.products);
      setOrders(ordRes.data.orders);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Unable to load administrative dashboard data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormDesc('');
    setFormPrice('');
    setFormOriginalPrice('');
    setFormCategory("Women's Clothing");
    setFormSizes('XS, S, M, L');
    setFormColorName('Obsidian');
    setFormColorHex('#141413');
    setFormStock('10');
    setFormSku(`LUMI-${Math.floor(100 + Math.random() * 899)}`);
    setFormImage(MEDIA_PRESETS[0]);
    setFormIsNew(true);
    setFormIsBest(false);
    setFormIsFeatured(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormDesc(product.description);
    setFormPrice(String(product.price));
    setFormOriginalPrice(product.originalPrice ? String(product.originalPrice) : '');
    setFormCategory(product.category);
    setFormSizes(product.sizes.join(', '));
    setFormColorName(product.colors[0]?.name || 'Obsidian');
    setFormColorHex(product.colors[0]?.hex || '#141413');
    setFormStock(String(product.stockQuantity));
    setFormSku(product.sku);
    setFormImage(product.images[0] || MEDIA_PRESETS[0]);
    setFormIsNew(product.isNewArrival);
    setFormIsBest(product.isBestSeller);
    setFormIsFeatured(product.isFeatured);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavingProduct(true);

    const payload = {
      name: formName.trim(),
      description: formDesc.trim(),
      price: Number(formPrice),
      originalPrice: formOriginalPrice.trim() ? Number(formOriginalPrice) : null,
      images: [formImage.trim()],
      category: formCategory,
      sizes: formSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: [{ name: formColorName.trim() || 'Obsidian', hex: formColorHex }],
      stockQuantity: Number(formStock),
      sku: formSku.trim(),
      isNewArrival: formIsNew,
      isBestSeller: formIsBest,
      isFeatured: formIsFeatured,
    };

    try {
      if (editingProduct) {
        await api.put(`/products/admin/${editingProduct.id}`, payload);
      } else {
        await api.post('/products/admin', payload);
      }
      setModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      setFormError(extractApiError(err, 'Unable to save product'));
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    try {
      await api.delete(`/products/admin/${productId}`);
      await loadAllAdminData();
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Could not delete product'));
    }
  };

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      const res = await api.put<{ order: Order }>(`/orders/admin/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data.order : o)));
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Failed to update order status'));
    }
  };

  const filteredOrders =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10">
      {/* Top Admin Header */}
      <div className="border-b border-[#E7E3DA] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#57534E] mb-1">
            LUMI STORE Operations
          </p>
          <h1 className="font-editorial text-4xl font-medium text-[#141413]">Administrative Console</h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-white border border-[#E7E3DA] p-3 space-y-1">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'products', label: `Products (${products.length})`, icon: ShoppingBag },
              { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
              { id: 'customers', label: 'Clients & Subscribers', icon: Users },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-[0.1em] font-medium transition-colors ${
                  activeTab === tab.id ? 'bg-[#141413] text-[#FAF9F6]' : 'text-[#57534E] hover:text-[#141413]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-8">
          {loading ? (
            <div className="bg-white border border-[#E7E3DA] p-12 text-center text-sm text-[#57534E]">
              Loading store telemetry...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && stats && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#E7E3DA] p-5">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#57534E] mb-2">Total Revenue</p>
                      <p className="font-mono text-2xl font-medium text-[#141413] tabular-nums">
                        ${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E7E3DA] p-5">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#57534E] mb-2">Total Orders</p>
                      <p className="font-mono text-2xl font-medium text-[#141413] tabular-nums">
                        {stats.totalOrders}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E7E3DA] p-5">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#57534E] mb-2">Pending Fulfillment</p>
                      <p className="font-mono text-2xl font-medium text-[#D97706] tabular-nums">
                        {stats.pendingOrders}
                      </p>
                    </div>
                    <div className="bg-white border border-[#E7E3DA] p-5">
                      <p className="text-[11px] uppercase tracking-[0.1em] text-[#57534E] mb-2">Low Stock (&le;10)</p>
                      <p className="font-mono text-2xl font-medium text-[#DC2626] tabular-nums">
                        {stats.lowStockCount}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E7E3DA]">
                    <div className="px-6 py-4 border-b border-[#E7E3DA] flex items-center justify-between">
                      <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#141413]">
                        Recent Orders
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="text-xs text-[#57534E] hover:text-[#141413] underline"
                      >
                        Manage All Orders
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#E7E3DA] text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                            <th className="py-3 px-6 font-medium">Order</th>
                            <th className="py-3 px-4 font-medium">Client</th>
                            <th className="py-3 px-4 font-medium">Destination</th>
                            <th className="py-3 px-4 font-medium">Status</th>
                            <th className="py-3 px-6 font-medium text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E7E3DA]">
                          {orders.slice(0, 6).map((order) => (
                            <tr key={order.id} className="hover:bg-[#FAF9F6]">
                              <td className="py-3.5 px-6 font-mono text-xs text-[#141413]">{order.orderNumber}</td>
                              <td className="py-3.5 px-4 text-[#141413]">
                                {order.firstName} {order.lastName}
                              </td>
                              <td className="py-3.5 px-4 text-[#57534E]">
                                {order.city}, {order.country}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="text-xs px-2.5 py-1 bg-[#F3F1EC] text-[#141413] font-medium">
                                  {order.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-6 text-right font-mono tabular-nums text-[#141413]">
                                ${order.total.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="bg-white border border-[#E7E3DA]">
                  <div className="px-6 py-4 border-b border-[#E7E3DA] flex items-center justify-between">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#141413]">
                      Catalog Inventory
                    </h2>
                    <span className="text-xs text-[#57534E] tabular-nums">{products.length} SKUs</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E7E3DA] text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                          <th className="py-3 px-6 font-medium">Product</th>
                          <th className="py-3 px-4 font-medium">SKU</th>
                          <th className="py-3 px-4 font-medium">Category</th>
                          <th className="py-3 px-4 font-medium text-right">Price</th>
                          <th className="py-3 px-4 font-medium text-right">Stock</th>
                          <th className="py-3 px-6 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E7E3DA]">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-[#FAF9F6]">
                            <td className="py-3 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-12 bg-[#F3F1EC] shrink-0 overflow-hidden">
                                  <ResilientImage
                                    src={p.images[0]}
                                    alt={p.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <span className="font-medium text-[#141413] line-clamp-1">{p.name}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-[#57534E]">{p.sku}</td>
                            <td className="py-3 px-4 text-xs text-[#57534E]">{p.category}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-[#141413]">
                              ${p.price.toFixed(2)}
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums">
                              <span className={p.stockQuantity <= 5 ? 'text-[#DC2626] font-medium' : 'text-[#141413]'}>
                                {p.stockQuantity}
                              </span>
                            </td>
                            <td className="py-3 px-6 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(p)}
                                  className="p-1.5 text-[#57534E] hover:text-[#141413]"
                                  aria-label={`Edit ${p.name}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(p.id)}
                                  className="p-1.5 text-[#57534E] hover:text-[#DC2626]"
                                  aria-label={`Delete ${p.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {['All', ...ORDER_STATUSES].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3.5 py-2 text-xs uppercase tracking-[0.08em] font-medium transition-colors ${
                          statusFilter === st
                            ? 'bg-[#141413] text-[#FAF9F6]'
                            : 'bg-white border border-[#E7E3DA] text-[#57534E] hover:text-[#141413]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-4">
                    {filteredOrders.map((order) => (
                      <div key={order.id} className="bg-white border border-[#E7E3DA] p-6 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7E3DA] pb-4">
                          <div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-sm font-semibold text-[#141413]">
                                {order.orderNumber}
                              </span>
                              <span className="text-xs text-[#8C877E] tabular-nums">
                                {new Date(order.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-xs text-[#57534E] mt-1">
                              {order.firstName} {order.lastName} · {order.email} · {order.phone}
                            </p>
                            <p className="text-xs text-[#57534E]">
                              {order.deliveryAddress}, {order.city}, {order.country}
                            </p>
                          </div>

                          <div className="flex items-center gap-4">
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                              aria-label={`Update status for ${order.orderNumber}`}
                              className="px-3 py-2 border border-[#D4CFC4] bg-[#FAF9F6] text-xs font-medium uppercase tracking-wider focus:outline-none focus:border-[#141413]"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <span className="font-mono text-base font-semibold text-[#141413] tabular-nums">
                              ${order.total.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-3 text-xs">
                              <div className="w-10 h-12 bg-[#F3F1EC] shrink-0 overflow-hidden">
                                <ResilientImage
                                  src={item.productImage}
                                  alt={item.productName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-[#141413] truncate">{item.productName}</p>
                                <p className="text-[#57534E]">
                                  {item.size} · {item.color} · Qty {item.quantity} · ${item.unitPrice.toFixed(2)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'customers' && (
                <div className="space-y-8">
                  <div className="bg-white border border-[#E7E3DA]">
                    <div className="px-6 py-4 border-b border-[#E7E3DA]">
                      <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#141413]">
                        Registered Accounts ({customers.length})
                      </h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#E7E3DA] text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                            <th className="py-3 px-6 font-medium">Name</th>
                            <th className="py-3 px-4 font-medium">Email</th>
                            <th className="py-3 px-4 font-medium">Role</th>
                            <th className="py-3 px-4 font-medium">Location</th>
                            <th className="py-3 px-6 font-medium text-right">Joined</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E7E3DA]">
                          {customers.map((c) => (
                            <tr key={c.id} className="hover:bg-[#FAF9F6]">
                              <td className="py-3 px-6 font-medium text-[#141413]">
                                {c.firstName} {c.lastName}
                              </td>
                              <td className="py-3 px-4 text-[#57534E]">{c.email}</td>
                              <td className="py-3 px-4 text-xs uppercase tracking-wider text-[#141413]">{c.role}</td>
                              <td className="py-3 px-4 text-[#57534E]">
                                {c.city ? `${c.city}, ${c.country}` : '—'}
                              </td>
                              <td className="py-3 px-6 text-right text-xs text-[#8C877E] tabular-nums">
                                {new Date(c.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E7E3DA] p-6">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#141413] mb-4">
                      Newsletter Subscribers ({subscribers.length})
                    </h2>
                    <div className="divide-y divide-[#E7E3DA]">
                      {subscribers.map((s) => (
                        <div key={s.id} className="py-2.5 flex items-center justify-between text-sm">
                          <span className="text-[#141413]">{s.email}</span>
                          <span className="text-xs text-[#8C877E] tabular-nums">
                            {new Date(s.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Product Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white border border-[#E7E3DA] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E7E3DA] pb-4">
              <h2 className="font-editorial text-2xl font-medium text-[#141413]">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Create New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[#57534E] hover:text-[#141413]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs">{formError}</div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4CFC4] text-sm font-mono focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CategoryName)}
                    className="w-full px-3 py-2 border border-[#D4CFC4] text-sm bg-white focus:outline-none focus:border-[#141413]"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">Price ($) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4CFC4] text-sm tabular-nums focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">
                    Original Price ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 border border-[#D4CFC4] text-sm tabular-nums focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">
                    Sizes (comma-separated) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formSizes}
                    onChange={(e) => setFormSizes(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">Primary Color *</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={formColorName}
                      onChange={(e) => setFormColorName(e.target.value)}
                      className="flex-1 px-3 py-2 border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#141413]"
                    />
                    <input
                      type="color"
                      value={formColorHex}
                      onChange={(e) => setFormColorHex(e.target.value)}
                      className="w-10 h-10 border border-[#D4CFC4] p-0.5 bg-white"
                      aria-label="Color hex"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">Stock Qty *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D4CFC4] text-sm tabular-nums focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.08em] text-[#57534E] mb-1">
                  Studio Photography Asset *
                </label>
                <select
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D4CFC4] text-sm bg-white focus:outline-none focus:border-[#141413]"
                >
                  {MEDIA_PRESETS.map((m) => (
                    <option key={m} value={m}>
                      {m.replace('/media/', '')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 text-xs text-[#141413]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsNew}
                    onChange={(e) => setFormIsNew(e.target.checked)}
                    className="accent-[#141413]"
                  />
                  <span>New Arrival</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsBest}
                    onChange={(e) => setFormIsBest(e.target.checked)}
                    className="accent-[#141413]"
                  />
                  <span>Best Seller</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsFeatured}
                    onChange={(e) => setFormIsFeatured(e.target.checked)}
                    className="accent-[#141413]"
                  />
                  <span>Featured Collection</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E7E3DA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-[#D4CFC4] text-xs uppercase tracking-[0.1em] text-[#141413]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 bg-[#141413] text-[#FAF9F6] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#2A2927] disabled:opacity-50"
                >
                  {savingProduct ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
