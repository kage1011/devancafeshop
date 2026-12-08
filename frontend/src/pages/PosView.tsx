import React, { useEffect, useMemo, useState } from 'react';
import {
  Coffee, Gift, Search, ShoppingCart, Plus, Minus, Trash2, Phone, Banknote,
  QrCode, Receipt, Sparkles, X, Check, History, Printer
} from 'lucide-react';
import { api } from '../api';
import { formatVnd } from '../themes';
import type { ThemeConfig } from '../themes';
import type { Banner, CartItem, Category, Member, OrderReceipt, Product, Topping, User } from '../types';
import { ReceiptModal } from './ReceiptModal';

interface PosViewProps {
  user: User;
  theme: ThemeConfig;
  onThemeSync: (t: any) => void;
}

export const PosView: React.FC<PosViewProps> = ({ user, theme, onThemeSync }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [selectedCatId, setSelectedCatId] = useState<number | 'all'>('all');
  const [search, setSearch] = useState('');

  // Topping modal state
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalToppings, setModalToppings] = useState<Topping[]>([]);
  const [modalQty, setModalQty] = useState(1);
  const [modalIsGift, setModalIsGift] = useState(false);

  // Cart & Checkout
  const [cart, setCart] = useState<CartItem[]>([]);
  const [memberPhone, setMemberPhone] = useState('');
  const [member, setMember] = useState<Member | null>(null);
  const [memberMsg, setMemberMsg] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Transfer'>('Cash');
  const [cashReceivedStr, setCashReceivedStr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Receipt & History
  const [activeReceipt, setActiveReceipt] = useState<OrderReceipt | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  const loadMenu = async () => {
    try {
      const data = await api.getPosMenu();
      setCategories(data.categories);
      setProducts(data.products);
      setToppings(data.toppings);
      setBanners(data.banners);
      if (data.theme) onThemeSync(data.theme);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCatId === 'all' || p.categoryId === selectedCatId;
      const matchSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.categoryName.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCatId, search]);

  const openProductModal = (p: Product) => {
    setModalProduct(p);
    setModalToppings([]);
    setModalQty(1);
    setModalIsGift(false);
  };

  const toggleModalTopping = (t: Topping) => {
    setModalToppings((prev) =>
      prev.some((x) => x.id === t.id) ? prev.filter((x) => x.id !== t.id) : [...prev, t]
    );
  };

  const addToCartFromModal = () => {
    if (!modalProduct) return;
    const sortedTopIds = modalToppings.map((t) => t.id).sort((a, b) => a - b).join(',');
    const cartKey = `${modalProduct.id}_${sortedTopIds}_${modalIsGift ? 'gift' : 'paid'}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + modalQty } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          product: modalProduct,
          quantity: modalQty,
          toppings: modalToppings,
          isGift: modalIsGift,
        },
      ];
    });
    setModalProduct(null);
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.cartKey === cartKey ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const toggleItemGift = (cartKey: string) => {
    setCart((prev) =>
      prev.map((i) => (i.cartKey === cartKey ? { ...i, isGift: !i.isGift } : i))
    );
  };

  const removeCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  // Totals calculation
  const subTotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const drinkUnit = item.isGift ? 0 : item.product.effectivePrice;
      const topSum = item.toppings.reduce((s, t) => s + t.price, 0);
      return sum + (drinkUnit + topSum) * item.quantity;
    }, 0);
  }, [cart]);

  const memberDiscountAmount = useMemo(() => {
    if (!member) return 0;
    return Math.round((subTotal * member.discountPercent) / 100);
  }, [subTotal, member]);

  const finalTotal = Math.max(0, subTotal - memberDiscountAmount);
  const cashReceived = Number(cashReceivedStr) || 0;
  const changeAmount = paymentMethod === 'Cash' ? Math.max(0, cashReceived - finalTotal) : 0;

  const handleLookupMember = async () => {
    if (!memberPhone.trim()) {
      setMember(null);
      setMemberMsg('');
      return;
    }
    try {
      const m = await api.lookupMember(memberPhone.trim());
      setMember(m);
      setMemberMsg(`✓ ${m.fullName} — ${m.tierName} (Giảm ${m.discountPercent}%)`);
    } catch {
      setMember(null);
      setMemberMsg('Không tìm thấy SĐT thành viên.');
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'Cash' && cashReceived < finalTotal) {
      alert('Số tiền khách đưa chưa đủ tổng thanh toán!');
      return;
    }
    setSubmitting(true);
    try {
      const receipt = await api.createOrder({
        storeId: user.storeId || 1,
        userId: user.id,
        memberPhone: member?.phone || (memberPhone.trim() || undefined),
        paymentMethod,
        cashReceived: paymentMethod === 'Cash' ? cashReceived : finalTotal,
        items: cart.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          isGift: i.isGift,
          toppings: i.toppings.map((t) => ({ id: t.id, name: t.name, price: t.price })),
        })),
      });
      setActiveReceipt(receipt);
      setCart([]);
      setCashReceivedStr('');
      setMember(null);
      setMemberPhone('');
      setMemberMsg('');
    } catch (err: any) {
      alert(err.message || 'Lỗi thanh toán');
    } finally {
      setSubmitting(false);
    }
  };

  const openHistory = async () => {
    setShowHistory(true);
    const list = await api.getOrders(user.storeId || undefined, user.id);
    setRecentOrders(list);
  };

  const openOldReceipt = async (id: number) => {
    const r = await api.getOrderReceipt(id);
    setShowHistory(false);
    setActiveReceipt(r);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 py-4 space-y-4">
      {/* Top Promotional Banners */}
      {banners.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {banners.map((b) => (
            <div
              key={b.id}
              style={{
                background: b.bgColor || 'linear-gradient(135deg, #8B5A2B 0%, #5C3D28 100%)',
              }}
              className="rounded-2xl overflow-hidden relative text-white shadow-sm min-h-[96px] flex items-center"
            >
              {b.imageUrl && (
                <>
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/15" />
                </>
              )}
              <div className="relative z-10 p-4 flex items-center justify-between gap-3 w-full">
                <div>
                  {b.badgeText && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-[11px] font-extrabold uppercase tracking-wider mb-1">
                      <Sparkles className="w-3 h-3" /> {b.badgeText}
                    </span>
                  )}
                  <h3 className="font-extrabold text-sm sm:text-base leading-snug">{b.title}</h3>
                  {b.subtitle && <p className="text-xs text-white/90 mt-0.5">{b.subtitle}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Split: Menu (left) + Cart/Checkout (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Menu */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="bg-white/90 backdrop-blur rounded-2xl p-3.5 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSelectedCatId('all')}
                className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  selectedCatId === 'all'
                    ? `${theme.accentBg} text-white shadow-sm`
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tất cả
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCatId(c.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    selectedCatId === c.id
                      ? `${theme.accentBg} text-white shadow-sm`
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm đồ uống..."
                  className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-slate-50"
                />
              </div>
              <button
                onClick={openHistory}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                title="Đơn hàng gần đây"
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">Đơn đã bán</span>
              </button>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {filteredProducts.map((p) => {
              const hasPromo = p.activeDiscountPercent > 0;
              return (
                <div
                  key={p.id}
                  onClick={() => openProductModal(p)}
                  className="group bg-white rounded-2xl shadow-sm hover:shadow-md border border-stone-200/80 hover:border-stone-300 transition cursor-pointer flex flex-col justify-between relative overflow-hidden"
                >
                  {hasPromo && (
                    <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold shadow-sm">
                      -{p.activeDiscountPercent}%
                    </span>
                  )}

                  <div>
                    <div className={`aspect-[4/3] w-full overflow-hidden ${theme.accentLight} flex items-center justify-center`}>
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <Coffee className={`w-10 h-10 ${theme.accentText} opacity-50`} />
                      )}
                    </div>
                    <div className="p-3.5 pb-0">
                      <div className="text-[11px] font-semibold text-stone-400 uppercase tracking-wide">
                        {p.categoryName}
                      </div>
                      <h4 className="font-bold text-stone-800 text-sm sm:text-base mt-0.5 leading-snug">
                        {p.name}
                      </h4>
                      {p.description && (
                        <p className="text-xs text-stone-500 line-clamp-2 mt-1">{p.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 pt-2.5 mt-2.5 border-t border-stone-100 flex items-end justify-between">
                    <div>
                      {hasPromo ? (
                        <>
                          <div className="text-xs text-stone-400 line-through tabular-nums">
                            {formatVnd(p.basePrice)}
                          </div>
                          <div className="text-base font-extrabold text-rose-600 tabular-nums">
                            {formatVnd(p.effectivePrice)}
                          </div>
                        </>
                      ) : (
                        <div className={`text-base font-extrabold tabular-nums ${theme.accentText}`}>
                          {formatVnd(p.basePrice)}
                        </div>
                      )}
                    </div>
                    <span className={`w-8 h-8 rounded-xl ${theme.accentBg} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition`}>
                      <Plus className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Cart & Checkout */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden sticky top-4">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2 font-extrabold text-slate-800">
              <ShoppingCart className={`w-5 h-5 ${theme.accentText}`} />
              Giỏ hàng ({cart.reduce((s, i) => s + i.quantity, 0)} ly)
            </div>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer"
              >
                Xóa tất cả
              </button>
            )}
          </div>

          <div className="p-4 space-y-3 max-h-[340px] overflow-y-auto">
            {cart.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                Chưa có đồ uống nào. Chọn món bên trái để thêm vào đơn!
              </div>
            ) : (
              cart.map((item) => {
                const unitDrink = item.isGift ? 0 : item.product.effectivePrice;
                const topSum = item.toppings.reduce((s, t) => s + t.price, 0);
                const lineTotal = (unitDrink + topSum) * item.quantity;

                return (
                  <div
                    key={item.cartKey}
                    className={`p-3 rounded-xl border ${
                      item.isGift ? 'bg-emerald-50/60 border-emerald-200' : 'bg-slate-50/70 border-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-sm text-slate-800">{item.product.name}</span>
                          {item.isGift && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                              TẶNG 0Đ
                            </span>
                          )}
                          {!item.isGift && item.product.activeDiscountPercent > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">
                              -{item.product.activeDiscountPercent}%
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Đơn giá: {item.isGift ? '0đ (Hàng tặng)' : formatVnd(item.product.effectivePrice)}
                        </div>
                        {item.toppings.length > 0 && (
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            + Topping: {item.toppings.map((t) => `${t.name} (${formatVnd(t.price)})`).join(', ')}
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <div className="font-extrabold text-sm text-slate-800">{formatVnd(lineTotal)}</div>
                        <button
                          onClick={() => removeCartItem(item.cartKey)}
                          className="text-slate-400 hover:text-rose-600 mt-1 cursor-pointer"
                          title="Xóa món"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-200/60">
                      <button
                        onClick={() => toggleItemGift(item.cartKey)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                          item.isGift
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                        }`}
                        title="Tùy chỉnh mức giá 0đ cho chương trình Mua 2 Tặng 1"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        {item.isGift ? 'Đang tặng 0đ' : 'Tặng 0đ'}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQty(item.cartKey, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-sm w-5 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(item.cartKey, 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Checkout Section */}
          <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-3">
            {/* Member Phone */}
            <div>
              <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                <Phone className="w-3.5 h-3.5" /> SĐT Thành viên (nhận ưu đãi)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={memberPhone}
                  onChange={(e) => setMemberPhone(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLookupMember()}
                  placeholder="VD: 0901234567"
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <button
                  type="button"
                  onClick={handleLookupMember}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-900 cursor-pointer"
                >
                  Kiểm tra
                </button>
              </div>
              {memberMsg && (
                <div className={`text-xs mt-1 font-medium ${member ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {memberMsg}
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">
                Hình thức thanh toán
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Cash')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    paymentMethod === 'Cash'
                      ? `${theme.accentBg} text-white border-transparent shadow-sm`
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Banknote className="w-4 h-4" /> Tiền mặt
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Transfer')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    paymentMethod === 'Transfer'
                      ? `${theme.accentBg} text-white border-transparent shadow-sm`
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <QrCode className="w-4 h-4" /> Chuyển khoản
                </button>
              </div>
            </div>

            {paymentMethod === 'Cash' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-600">Tiền khách đưa:</label>
                  <input
                    type="number"
                    min={0}
                    value={cashReceivedStr}
                    onChange={(e) => setCashReceivedStr(e.target.value)}
                    placeholder="Nhập số tiền..."
                    className="w-36 px-3 py-1.5 rounded-xl border border-slate-200 text-sm font-bold text-right bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[50000, 100000, 200000, 500000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setCashReceivedStr(String(amt))}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-orange-50 cursor-pointer"
                    >
                      {formatVnd(amt)}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setCashReceivedStr(String(finalTotal))}
                    className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                  >
                    Đủ tiền
                  </button>
                </div>
                {cashReceived > 0 && (
                  <div className="flex justify-between text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
                    <span>Tiền thừa trả khách:</span>
                    <span>{formatVnd(changeAmount)}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-center text-xs text-sky-900">
                <div className="font-bold mb-1">Quét mã QR Chuyển khoản</div>
                <div className="text-[11px] text-sky-700">
                  Ngân hàng MB Bank • STK: 0901234567 • Số tiền: <b>{formatVnd(finalTotal)}</b>
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="pt-2 border-t border-slate-200 space-y-1 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính:</span>
                <span>{formatVnd(subTotal)}</span>
              </div>
              {memberDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Giảm thành viên (-{member?.discountPercent}%):</span>
                  <span>-{formatVnd(memberDiscountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-1">
                <span>Tổng cộng:</span>
                <span className={theme.accentText}>{formatVnd(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={cart.length === 0 || submitting}
              onClick={handleCheckout}
              className={`w-full py-3 rounded-xl font-bold text-white shadow-md flex items-center justify-center gap-2 transition ${theme.accentBg} ${theme.accentHover} disabled:opacity-50 cursor-pointer`}
            >
              <Receipt className="w-5 h-5" />
              {submitting ? 'Đang xử lý...' : 'Thanh toán & In hóa đơn'}
            </button>
          </div>
        </div>
      </div>

      {/* Topping & Cup Config Modal */}
      {modalProduct && (
        <div className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {modalProduct.imageUrl ? (
                  <img
                    src={modalProduct.imageUrl}
                    alt={modalProduct.name}
                    className="w-12 h-12 rounded-xl object-cover border border-stone-200 shrink-0"
                  />
                ) : (
                  <div className={`w-12 h-12 rounded-xl ${theme.accentLight} ${theme.accentText} flex items-center justify-center shrink-0`}>
                    <Coffee className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-extrabold text-lg text-slate-800 truncate">{modalProduct.name}</h3>
                  <div className="text-sm text-slate-500">
                    Giá món:{' '}
                    {modalIsGift ? (
                      <span className="font-bold text-emerald-600">0đ (Hàng tặng)</span>
                    ) : (
                      <span className={`font-bold ${theme.accentText}`}>
                        {formatVnd(modalProduct.effectivePrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                aria-label="Đóng"
                onClick={() => setModalProduct(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
              <div>
                <div className="text-xs font-bold uppercase text-slate-500 mb-2">
                  Chọn thêm Topping (tính theo từng ly)
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {toppings.map((t) => {
                    const checked = modalToppings.some((x) => x.id === t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleModalTopping(t)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm transition cursor-pointer ${
                          checked
                            ? 'bg-orange-50 border-orange-400 text-orange-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                              checked ? 'bg-orange-500 border-orange-500 text-white' : 'border-slate-300'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span>{t.name}</span>
                        </div>
                        <span className="font-bold">+{formatVnd(t.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-sm font-semibold text-emerald-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={modalIsGift}
                    onChange={(e) => setModalIsGift(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <Gift className="w-4 h-4" />
                  Đánh dấu hàng tặng 0đ (Mua 2 tặng 1)
                </label>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">Số lượng ly:</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-extrabold text-base w-6 text-center">{modalQty}</span>
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => q + 1)}
                    className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <button
                type="button"
                onClick={addToCartFromModal}
                className={`w-full py-3 rounded-xl font-bold text-white shadow cursor-pointer ${theme.accentBg} ${theme.accentHover}`}
              >
                Thêm vào giỏ —{' '}
                {formatVnd(
                  ((modalIsGift ? 0 : modalProduct.effectivePrice) +
                    modalToppings.reduce((s, t) => s + t.price, 0)) *
                    modalQty
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800">Đơn hàng gần đây của bạn</h3>
              <button onClick={() => setShowHistory(false)} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 max-h-[65vh] overflow-y-auto divide-y divide-slate-100">
              {recentOrders.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">Chưa có đơn hàng nào.</div>
              ) : (
                recentOrders.map((o) => (
                  <div key={o.Id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-slate-800">{o.OrderCode}</div>
                      <div className="text-xs text-slate-500">
                        {new Date(o.CreatedAt).toLocaleString('vi-VN')} •{' '}
                        {o.PaymentMethod === 'Cash' ? 'Tiền mặt' : 'Chuyển khoản'}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-sm text-orange-600">{formatVnd(o.FinalTotal)}</span>
                      <button
                        onClick={() => openOldReceipt(o.Id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Xem/In
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {activeReceipt && (
        <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />
      )}
    </div>
  );
};
