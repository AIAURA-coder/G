import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { BakeryConfig, CartItem, CheckoutFormState } from '../types';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrency,
  getLagosDateString,
  isConfiguredWhatsappNumber,
} from '../utils/bakery';

interface CartDrawerProps {
  isOpen: boolean;
  config: BakeryConfig;
  items: CartItem[];
  notes: string;
  onClose: () => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onUpdateNotes: (notes: string) => void;
  onClearCart: () => void;
  onOpenCustomCake: () => void;
}

export function CartDrawer({
  isOpen,
  config,
  items,
  notes,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateNotes,
  onClearCart,
  onOpenCustomCake,
}: CartDrawerProps) {
  const hasCakeInCart = useMemo(
    () => items.some((item) => item.isCake),
    [items],
  );

  const minDateNeeded = useMemo(
    () =>
      getLagosDateString(
        hasCakeInCart ? config.cakeLeadTimeDays : 0,
        config.timezone,
      ),
    [hasCakeInCart, config.cakeLeadTimeDays, config.timezone],
  );

  const [checkout, setCheckout] = useState<CheckoutFormState>(() => ({
    customerName: '',
    customerPhone: '',
    fulfillment: 'delivery',
    deliveryAddress: '',
    dateNeeded: getLagosDateString(0, config.timezone),
  }));

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [missingWaWarning, setMissingWaWarning] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  // Keep dateNeeded compliant when cake lead-time changes
  useEffect(() => {
    setCheckout((prev) => {
      if (!prev.dateNeeded || prev.dateNeeded < minDateNeeded) {
        return { ...prev, dateNeeded: minDateNeeded };
      }
      return prev;
    });
  }, [minDateNeeded]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pricedItems = items.filter((item) => item.unitPrice !== null);
  const quoteItems = items.filter((item) => item.unitPrice === null);
  const subtotal = pricedItems.reduce(
    (sum, item) => sum + (item.unitPrice ?? 0) * item.quantity,
    0,
  );

  const validateCheckout = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!checkout.customerName.trim()) {
      nextErrors.customerName = 'Please enter your name.';
    }
    if (!checkout.customerPhone.trim() || checkout.customerPhone.trim().length < 7) {
      nextErrors.customerPhone = 'Please enter a valid phone number.';
    }
    if (
      checkout.fulfillment === 'delivery' &&
      !checkout.deliveryAddress.trim()
    ) {
      nextErrors.deliveryAddress = 'Please enter your delivery address in Lagos.';
    }
    if (!checkout.dateNeeded) {
      nextErrors.dateNeeded = 'Please select the date you need your order.';
    } else if (checkout.dateNeeded < minDateNeeded) {
      nextErrors.dateNeeded = hasCakeInCart
        ? `Cakes require at least ${config.cakeLeadTimeDays} days notice. Earliest date is ${minDateNeeded}.`
        : 'Please pick today or a future date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const formattedMessage = buildOrderWhatsAppMessage(
    config,
    items,
    notes,
    checkout,
  );

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Clipboard blocked in restricted contexts; ignore gracefully
    }
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validateCheckout()) return;

    if (!isConfiguredWhatsappNumber(config.whatsappNumber)) {
      setMissingWaWarning(true);
      return;
    }

    setMissingWaWarning(false);
    const waUrl = buildWhatsAppUrl(config.whatsappNumber, formattedMessage);
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92dvh] bg-white rounded-t-3xl sm:rounded-3xl border border-[#EAE2D9] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DDD2C7] rounded-full mx-auto mt-3 sm:hidden shrink-0" />

        <div className="px-5 py-3.5 border-b border-[#F1EAE1] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[var(--brand)]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-display text-xl font-semibold text-[#1F1714]"
            >
              Your Order
            </h2>
          </div>

          <div className="flex items-center gap-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="min-h-[44px] px-3 text-xs font-medium text-[#7A685F] hover:text-[#1F1714] cursor-pointer"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#6E5D55] hover:bg-[#F5EFE8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-xs mx-auto">
                <p className="text-base font-semibold text-[#1F1714]">
                  Your order bag is empty
                </p>
                <p className="text-sm text-[#6E5D55]">
                  Add freshly baked cakes, small chops, or pastries to get started.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold cursor-pointer"
                >
                  Browse Menu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCustomCake();
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#EAE2D9] text-[#1F1714] hover:bg-[#FBF8F4] text-sm font-semibold cursor-pointer"
                >
                  Request Custom Cake
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Priced items */}
              {pricedItems.length > 0 && (
                <div className="space-y-3">
                  {pricedItems.map((item) => (
                    <div
                      key={item.cartKey}
                      className="flex items-center justify-between gap-3 pb-3 border-b border-[#F3ECE4]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#1F1714] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6E5D55] mt-0.5 tabular-nums">
                          {item.variantLabel ? `${item.variantLabel} · ` : ''}
                          {formatCurrency(item.unitPrice ?? 0, config.currencySymbol)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="inline-flex items-center border border-[#EAE2D9] rounded-xl bg-[#FBF8F4]">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => onUpdateQuantity(item.cartKey, -1)}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#1F1714] hover:bg-[#EFE7DE] rounded-l-xl cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => onUpdateQuantity(item.cartKey, 1)}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#1F1714] hover:bg-[#EFE7DE] rounded-r-xl cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right min-w-[70px]">
                          <p className="text-sm font-bold text-[#1F1714] tabular-nums">
                            {formatCurrency(
                              (item.unitPrice ?? 0) * item.quantity,
                              config.currencySymbol,
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => onRemoveItem(item.cartKey)}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#8B786E] hover:text-[#B42318] rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-semibold text-[#1F1714]">
                      Subtotal
                    </span>
                    <span className="text-lg font-bold text-[#1F1714] tabular-nums">
                      {formatCurrency(subtotal, config.currencySymbol)}
                    </span>
                  </div>
                </div>
              )}

              {/* Price on request items */}
              {quoteItems.length > 0 && (
                <div className="rounded-2xl bg-[#FBF8F4] border border-[#EAE2D9] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1F1714]">
                      Price on request items
                    </p>
                    <span className="text-[11px] font-medium text-[var(--brand)]">
                      Final price confirmed on WhatsApp
                    </span>
                  </div>
                  {quoteItems.map((item) => (
                    <div
                      key={item.cartKey}
                      className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAE2D9]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1F1714]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6E5D55]">
                          {item.priceNote || 'Quoted based on event details'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="inline-flex items-center border border-[#EAE2D9] rounded-xl bg-white">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => onUpdateQuantity(item.cartKey, -1)}
                            className="min-h-[40px] min-w-[38px] flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => onUpdateQuantity(item.cartKey, 1)}
                            className="min-h-[40px] min-w-[38px] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => onRemoveItem(item.cartKey)}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#8B786E] hover:text-[#B42318] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes field */}
              <div>
                <label
                  htmlFor="cart-notes"
                  className="block text-xs font-semibold text-[#1F1714] mb-1.5"
                >
                  Order notes (optional)
                </label>
                <textarea
                  id="cart-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => onUpdateNotes(e.target.value)}
                  placeholder="Cake inscription, allergies, guest count for platter, or landmark..."
                  className="w-full rounded-xl border border-[#EAE2D9] bg-[#FBF8F4] px-3.5 py-2.5 text-sm text-[#1F1714] placeholder:text-[#9A8980] focus:outline-none focus:border-[var(--brand)]"
                />
              </div>

              {/* Checkout Form */}
              <form
                id="checkout-form"
                onSubmit={handleOrderSubmit}
                noValidate
                className="space-y-4 pt-2 border-t border-[#F1EAE1]"
              >
                <h3 className="text-sm font-bold text-[#1F1714]">
                  Checkout details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-semibold text-[#1F1714] mb-1"
                    >
                      Your name *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={checkout.customerName}
                      onChange={(e) => {
                        setCheckout((p) => ({ ...p, customerName: e.target.value }));
                        if (errors.customerName) {
                          setErrors((er) => ({ ...er, customerName: '' }));
                        }
                      }}
                      placeholder="e.g. Tunde Adeyemi"
                      className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] placeholder:text-[#9A8980] focus:outline-none focus:border-[var(--brand)]"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-[#B42318]">
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-semibold text-[#1F1714] mb-1"
                    >
                      Phone number *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={checkout.customerPhone}
                      onChange={(e) => {
                        setCheckout((p) => ({ ...p, customerPhone: e.target.value }));
                        if (errors.customerPhone) {
                          setErrors((er) => ({ ...er, customerPhone: '' }));
                        }
                      }}
                      placeholder="0803 123 4567"
                      className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] placeholder:text-[#9A8980] focus:outline-none focus:border-[var(--brand)]"
                    />
                    {errors.customerPhone && (
                      <p className="mt-1 text-xs text-[#B42318]">
                        {errors.customerPhone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Pickup / Delivery Toggle */}
                <div>
                  <span className="block text-xs font-semibold text-[#1F1714] mb-1.5">
                    Pickup or Delivery
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F5EFE8]">
                    <button
                      type="button"
                      onClick={() =>
                        setCheckout((p) => ({ ...p, fulfillment: 'delivery' }))
                      }
                      className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        checkout.fulfillment === 'delivery'
                          ? 'bg-white text-[#1F1714] shadow-xs'
                          : 'text-[#6E5D55] hover:text-[#1F1714]'
                      }`}
                    >
                      Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckout((p) => ({ ...p, fulfillment: 'pickup' }))
                      }
                      className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        checkout.fulfillment === 'pickup'
                          ? 'bg-white text-[#1F1714] shadow-xs'
                          : 'text-[#6E5D55] hover:text-[#1F1714]'
                      }`}
                    >
                      Pickup / Drive-through
                    </button>
                  </div>
                </div>

                {checkout.fulfillment === 'delivery' && (
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold text-[#1F1714] mb-1"
                    >
                      Delivery address *
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      value={checkout.deliveryAddress}
                      onChange={(e) => {
                        setCheckout((p) => ({
                          ...p,
                          deliveryAddress: e.target.value,
                        }));
                        if (errors.deliveryAddress) {
                          setErrors((er) => ({ ...er, deliveryAddress: '' }));
                        }
                      }}
                      placeholder="Street, estate or bus stop in Lagos"
                      className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] placeholder:text-[#9A8980] focus:outline-none focus:border-[var(--brand)]"
                    />
                    {errors.deliveryAddress && (
                      <p className="mt-1 text-xs text-[#B42318]">
                        {errors.deliveryAddress}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-date"
                    className="block text-xs font-semibold text-[#1F1714] mb-1"
                  >
                    Date needed *
                  </label>
                  <input
                    id="checkout-date"
                    type="date"
                    required
                    min={minDateNeeded}
                    value={checkout.dateNeeded}
                    onChange={(e) => {
                      setCheckout((p) => ({ ...p, dateNeeded: e.target.value }));
                      if (errors.dateNeeded) {
                        setErrors((er) => ({ ...er, dateNeeded: '' }));
                      }
                    }}
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] tabular-nums focus:outline-none focus:border-[var(--brand)]"
                  />
                  {hasCakeInCart && (
                    <p className="mt-1.5 text-xs text-[#6E5D55]">
                      Cakes need advance notice. We&apos;ll confirm your date on WhatsApp.
                    </p>
                  )}
                  {errors.dateNeeded && (
                    <p className="mt-1 text-xs text-[#B42318]">
                      {errors.dateNeeded}
                    </p>
                  )}
                </div>

                {missingWaWarning && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#F3C9A8] bg-[#FFF8F1] p-3.5 text-xs text-[#7C3A16] space-y-2"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          WhatsApp number not set yet
                        </p>
                        <p className="mt-0.5 leading-relaxed">
                          The shop owner still needs to replace the placeholder{' '}
                          <code className="font-mono">{config.whatsappNumber}</code>{' '}
                          in the config. You can copy your formatted order below and send it directly.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyOrder}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white border border-[#E6C9BC] text-[#1F1714] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedMessage ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Order copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy order message</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                <p className="text-[11px] text-[#7A685F] leading-relaxed">
                  {config.deliveryInfo} {config.paymentInfo}
                </p>
              </form>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="px-5 py-3.5 border-t border-[#F1EAE1] bg-white shrink-0 space-y-2">
            <button
              type="submit"
              form="checkout-form"
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Order on WhatsApp</span>
              {pricedItems.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatCurrency(subtotal, config.currencySymbol)}
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
