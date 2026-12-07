import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Copy,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import type { BakeryConfig, CustomCakeFormState } from '../types';
import {
  buildCustomCakeWhatsAppMessage,
  buildWhatsAppUrl,
  getLagosDateString,
  isConfiguredWhatsappNumber,
} from '../utils/bakery';

interface CustomCakeModalProps {
  isOpen: boolean;
  config: BakeryConfig;
  onClose: () => void;
}

const FLAVORS: CustomCakeFormState['flavor'][] = [
  'Red Velvet',
  'Chocolate',
  'Oreo & Cookies',
  'Other',
];

const SIZES = [
  '6 inch',
  '8 inch',
  '10 inch',
  '2-Tier (8" + 6")',
  '3-Tier (10" + 8" + 6")',
  'Not sure yet',
];

export function CustomCakeModal({
  isOpen,
  config,
  onClose,
}: CustomCakeModalProps) {
  const minDateNeeded = useMemo(
    () => getLagosDateString(config.cakeLeadTimeDays, config.timezone),
    [config.cakeLeadTimeDays, config.timezone],
  );

  const [form, setForm] = useState<CustomCakeFormState>(() => ({
    occasion: 'Birthday',
    flavor: 'Red Velvet',
    customFlavorDetail: '',
    size: '8 inch',
    guests: '25',
    dateNeeded: getLagosDateString(config.cakeLeadTimeDays, config.timezone),
    cakeMessage: '',
    designNotes: '',
    customerName: '',
    customerPhone: '',
  }));

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [missingWaWarning, setMissingWaWarning] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  useEffect(() => {
    setForm((prev) => {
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

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!form.occasion.trim()) {
      nextErrors.occasion = 'Please enter the occasion.';
    }
    if (!form.guests.trim()) {
      nextErrors.guests = 'Please estimate how many guests.';
    }
    if (!form.dateNeeded) {
      nextErrors.dateNeeded = 'Please choose your event date.';
    } else if (form.dateNeeded < minDateNeeded) {
      nextErrors.dateNeeded = `Custom cakes need at least ${config.cakeLeadTimeDays} days notice. Earliest date is ${minDateNeeded}.`;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const formattedMessage = buildCustomCakeWhatsAppMessage(config, form);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Ignore if clipboard permission denied
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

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
      aria-labelledby="custom-cake-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92dvh] bg-white rounded-t-3xl sm:rounded-3xl border border-[#EAE2D9] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DDD2C7] rounded-full mx-auto mt-3 sm:hidden shrink-0" />

        <div className="px-5 py-3.5 border-b border-[#F1EAE1] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--brand)]" aria-hidden="true" />
            <h2
              id="custom-cake-title"
              className="font-display text-xl font-semibold text-[#1F1714]"
            >
              Custom Cake Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom cake form"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#6E5D55] hover:bg-[#F5EFE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          id="custom-cake-form"
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 overflow-y-auto px-5 py-4 space-y-4"
        >
          <p className="text-sm text-[#6E5D55] leading-relaxed">
            Tell us about your celebration cake and send the details straight to our bakers on WhatsApp for a fast quote.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cake-occasion"
                className="block text-xs font-semibold text-[#1F1714] mb-1"
              >
                Occasion *
              </label>
              <input
                id="cake-occasion"
                type="text"
                required
                value={form.occasion}
                onChange={(e) => {
                  setForm((p) => ({ ...p, occasion: e.target.value }));
                  if (errors.occasion) setErrors((er) => ({ ...er, occasion: '' }));
                }}
                placeholder="Birthday, Wedding, Anniversary..."
                className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] focus:outline-none focus:border-[var(--brand)]"
              />
              {errors.occasion && (
                <p className="mt-1 text-xs text-[#B42318]">{errors.occasion}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cake-guests"
                className="block text-xs font-semibold text-[#1F1714] mb-1"
              >
                Number of guests *
              </label>
              <input
                id="cake-guests"
                type="text"
                inputMode="numeric"
                required
                value={form.guests}
                onChange={(e) => {
                  setForm((p) => ({ ...p, guests: e.target.value }));
                  if (errors.guests) setErrors((er) => ({ ...er, guests: '' }));
                }}
                placeholder="e.g. 30"
                className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] tabular-nums focus:outline-none focus:border-[var(--brand)]"
              />
              {errors.guests && (
                <p className="mt-1 text-xs text-[#B42318]">{errors.guests}</p>
              )}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1F1714] mb-1.5">
              Flavor *
            </span>
            <div className="grid grid-cols-2 gap-2">
              {FLAVORS.map((flavor) => {
                const active = form.flavor === flavor;
                return (
                  <button
                    key={flavor}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, flavor }))}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--brand)]'
                        : 'bg-white border-[#EAE2D9] text-[#1F1714] hover:border-[#CBBDB0]'
                    }`}
                  >
                    {flavor}
                  </button>
                );
              })}
            </div>
            {form.flavor === 'Other' && (
              <input
                type="text"
                value={form.customFlavorDetail}
                onChange={(e) =>
                  setForm((p) => ({ ...p, customFlavorDetail: e.target.value }))
                }
                placeholder="Specify your preferred flavor (e.g. Vanilla & Strawberry)"
                className="mt-2 w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] focus:outline-none focus:border-[var(--brand)]"
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cake-size"
                className="block text-xs font-semibold text-[#1F1714] mb-1"
              >
                Preferred size
              </label>
              <select
                id="cake-size"
                value={form.size}
                onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3 py-2 text-sm text-[#1F1714] focus:outline-none focus:border-[var(--brand)]"
              >
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cake-date"
                className="block text-xs font-semibold text-[#1F1714] mb-1"
              >
                Date needed *
              </label>
              <input
                id="cake-date"
                type="date"
                required
                min={minDateNeeded}
                value={form.dateNeeded}
                onChange={(e) => {
                  setForm((p) => ({ ...p, dateNeeded: e.target.value }));
                  if (errors.dateNeeded) {
                    setErrors((er) => ({ ...er, dateNeeded: '' }));
                  }
                }}
                className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] tabular-nums focus:outline-none focus:border-[var(--brand)]"
              />
              {errors.dateNeeded && (
                <p className="mt-1 text-xs text-[#B42318]">
                  {errors.dateNeeded}
                </p>
              )}
            </div>
          </div>

          <p className="text-xs text-[#6E5D55] -mt-2">
            Cakes need at least {config.cakeLeadTimeDays} days advance notice. We&apos;ll confirm your date on WhatsApp.
          </p>

          <div>
            <label
              htmlFor="cake-message"
              className="block text-xs font-semibold text-[#1F1714] mb-1"
            >
              Message to write on the cake
            </label>
            <input
              id="cake-message"
              type="text"
              value={form.cakeMessage}
              onChange={(e) =>
                setForm((p) => ({ ...p, cakeMessage: e.target.value }))
              }
              placeholder="e.g. Happy 30th Birthday Chioma!"
              className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] focus:outline-none focus:border-[var(--brand)]"
            />
          </div>

          <div>
            <label
              htmlFor="cake-notes"
              className="block text-xs font-semibold text-[#1F1714] mb-1"
            >
              Design notes
            </label>
            <textarea
              id="cake-notes"
              rows={2}
              value={form.designNotes}
              onChange={(e) =>
                setForm((p) => ({ ...p, designNotes: e.target.value }))
              }
              placeholder="Colors, theme, buttercream or fondant, toppers..."
              className="w-full rounded-xl border border-[#EAE2D9] bg-[#FBF8F4] px-3.5 py-2.5 text-sm text-[#1F1714] focus:outline-none focus:border-[var(--brand)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="cake-customer-name"
                className="block text-xs font-semibold text-[#1F1714] mb-1"
              >
                Your name (optional)
              </label>
              <input
                id="cake-customer-name"
                type="text"
                value={form.customerName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, customerName: e.target.value }))
                }
                placeholder="Your name"
                className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] focus:outline-none focus:border-[var(--brand)]"
              />
            </div>

            <div>
              <label
                htmlFor="cake-customer-phone"
                className="block text-xs font-semibold text-[#1F1714] mb-1"
              >
                Phone (optional)
              </label>
              <input
                id="cake-customer-phone"
                type="tel"
                value={form.customerPhone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, customerPhone: e.target.value }))
                }
                placeholder="0803 123 4567"
                className="w-full min-h-[44px] rounded-xl border border-[#EAE2D9] bg-white px-3.5 py-2 text-sm text-[#1F1714] focus:outline-none focus:border-[var(--brand)]"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[var(--brand-soft)] border border-[var(--brand-border)] p-3 flex items-start gap-2.5 text-xs text-[#4A2619]">
            <Camera className="w-4 h-4 shrink-0 mt-0.5 text-[var(--brand)]" aria-hidden="true" />
            <p className="font-medium leading-relaxed">
              After sending, please attach your reference photo in the WhatsApp chat.
            </p>
          </div>

          {missingWaWarning && (
            <div
              role="alert"
              className="rounded-xl border border-[#F3C9A8] bg-[#FFF8F1] p-3.5 text-xs text-[#7C3A16] space-y-2"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">WhatsApp number not set yet</p>
                  <p className="mt-0.5 leading-relaxed">
                    Please update <code className="font-mono">{config.whatsappNumber}</code>{' '}
                    with the owner&apos;s real number in the config. Meanwhile, copy your request below.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white border border-[#E6C9BC] text-[#1F1714] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedMessage ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Request copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy cake request</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        <div className="px-5 py-3.5 border-t border-[#F1EAE1] bg-white shrink-0">
          <button
            type="submit"
            form="custom-cake-form"
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Send Request on WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
