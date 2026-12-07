import type {
  BakeryConfig,
  CartItem,
  CheckoutFormState,
  CustomCakeFormState,
  DayKey,
} from '../types';

const WEEKDAY_TO_KEY: Record<string, DayKey> = {
  Mon: 'mon',
  Tue: 'tue',
  Wed: 'wed',
  Thu: 'thu',
  Fri: 'fri',
  Sat: 'sat',
  Sun: 'sun',
};

function parseHexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) {
    return { r: 184, g: 81, b: 46 }; // fallback #B8512E
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function getBrandCssVariables(brandColor: string): Record<string, string> {
  const { r, g, b } = parseHexToRgb(brandColor);
  const darken = (val: number) => Math.max(0, Math.round(val * 0.84));
  const blendWhite = (val: number, alpha: number) =>
    Math.round(val * alpha + 255 * (1 - alpha));

  return {
    '--brand': `rgb(${r}, ${g}, ${b})`,
    '--brand-hover': `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`,
    '--brand-soft': `rgb(${blendWhite(r, 0.11)}, ${blendWhite(g, 0.11)}, ${blendWhite(b, 0.11)})`,
    '--brand-border': `rgb(${blendWhite(r, 0.28)}, ${blendWhite(g, 0.28)}, ${blendWhite(b, 0.28)})`,
  };
}

export function formatCurrency(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString('en-NG')}`;
}

export function formatTime24To12(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr || '0', 10);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  if (m === 0) {
    return `${hour12}${period}`;
  }
  return `${hour12}:${String(m).padStart(2, '0')}${period}`;
}

function toMinutes(time24: string): number {
  const [hStr, mStr] = time24.split(':');
  return Number.parseInt(hStr, 10) * 60 + Number.parseInt(mStr || '0', 10);
}

export function getLagosClockParts(timezone: string): {
  year: number;
  month: number;
  day: number;
  dayKey: DayKey;
  minutesNow: number;
} {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';

  const weekday = getPart('weekday');
  const year = Number.parseInt(getPart('year'), 10);
  const month = Number.parseInt(getPart('month'), 10);
  const day = Number.parseInt(getPart('day'), 10);
  const rawHour = Number.parseInt(getPart('hour'), 10);
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number.parseInt(getPart('minute'), 10);

  return {
    year,
    month,
    day,
    dayKey: WEEKDAY_TO_KEY[weekday] ?? 'mon',
    minutesNow: hour * 60 + minute,
  };
}

export function getLagosDateString(
  offsetDays = 0,
  timezone = 'Africa/Lagos',
): string {
  const { year, month, day } = getLagosClockParts(timezone);
  const target = new Date(Date.UTC(year, month - 1, day + offsetDays));
  const y = target.getUTCFullYear();
  const m = String(target.getUTCMonth() + 1).padStart(2, '0');
  const d = String(target.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map((n) => Number.parseInt(n, 10));
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-NG', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export interface OpenStatusResult {
  isOpen: boolean;
  label: string;
  todayKey: DayKey;
}

export function getStoreOpenStatus(config: BakeryConfig): OpenStatusResult {
  const { dayKey, minutesNow } = getLagosClockParts(config.timezone);
  const schedule = config.openingHours;
  const todayIdx = schedule.findIndex((s) => s.key === dayKey);
  const todayEntry = todayIdx >= 0 ? schedule[todayIdx] : schedule[0];

  if (todayEntry?.hours) {
    const openMins = toMinutes(todayEntry.hours.open);
    const closeMins = toMinutes(todayEntry.hours.close);
    if (minutesNow >= openMins && minutesNow < closeMins) {
      return {
        isOpen: true,
        label: `Open now · closes ${formatTime24To12(todayEntry.hours.close)}`,
        todayKey: dayKey,
      };
    }
    if (minutesNow < openMins) {
      return {
        isOpen: false,
        label: `Closed · opens today ${formatTime24To12(todayEntry.hours.open)}`,
        todayKey: dayKey,
      };
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const nextIdx = (todayIdx + offset) % schedule.length;
    const nextEntry = schedule[nextIdx];
    if (nextEntry?.hours) {
      return {
        isOpen: false,
        label: `Closed · opens ${nextEntry.shortLabel} ${formatTime24To12(nextEntry.hours.open)}`,
        todayKey: dayKey,
      };
    }
  }

  return {
    isOpen: false,
    label: 'Closed',
    todayKey: dayKey,
  };
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function isConfiguredWhatsappNumber(raw: string): boolean {
  if (!raw || /x/i.test(raw)) return false;
  const digits = sanitizeWhatsappNumber(raw);
  return digits.length >= 10 && digits.length <= 15;
}

export function buildWhatsAppUrl(rawNumber: string, message: string): string {
  const cleanNumber = sanitizeWhatsappNumber(rawNumber);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildGoogleMapsDirectionsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function buildOrderWhatsAppMessage(
  config: BakeryConfig,
  items: CartItem[],
  notes: string,
  checkout: CheckoutFormState,
): string {
  const pricedItems = items.filter((item) => item.unitPrice !== null);
  const quoteItems = items.filter((item) => item.unitPrice === null);
  const subtotal = pricedItems.reduce(
    (sum, item) => sum + (item.unitPrice ?? 0) * item.quantity,
    0,
  );

  const lines: string[] = [
    `Hello ${config.businessName}! I would like to place an order:`,
    '',
  ];

  if (pricedItems.length > 0) {
    lines.push('*Order Items:*');
    pricedItems.forEach((item) => {
      const sizeText = item.variantLabel ? ` (${item.variantLabel})` : '';
      const lineTotal = (item.unitPrice ?? 0) * item.quantity;
      lines.push(
        `• ${item.name}${sizeText} × ${item.quantity} — ${formatCurrency(lineTotal, config.currencySymbol)}`,
      );
    });
    lines.push(
      `*Subtotal:* ${formatCurrency(subtotal, config.currencySymbol)}`,
    );
  }

  if (quoteItems.length > 0) {
    if (pricedItems.length > 0) lines.push('');
    lines.push('*Items to be Quoted:*');
    quoteItems.forEach((item) => {
      const sizeText = item.variantLabel ? ` (${item.variantLabel})` : '';
      lines.push(`• ${item.name}${sizeText} × ${item.quantity} (Price on request)`);
    });
  }

  lines.push('');
  lines.push(
    `*Fulfillment:* ${checkout.fulfillment === 'delivery' ? 'Delivery' : 'Pickup / Drive-through'}`,
  );
  if (checkout.fulfillment === 'delivery' && checkout.deliveryAddress.trim()) {
    lines.push(`*Delivery Address:* ${checkout.deliveryAddress.trim()}`);
  }
  lines.push(`*Date Needed:* ${formatReadableDate(checkout.dateNeeded)}`);
  lines.push(`*Customer Name:* ${checkout.customerName.trim()}`);
  lines.push(`*Phone:* ${checkout.customerPhone.trim()}`);

  if (notes.trim()) {
    lines.push(`*Order Notes:* ${notes.trim()}`);
  }

  lines.push('');
  lines.push('Please confirm availability and payment details. Thank you!');

  return lines.join('\n');
}

export function buildCustomCakeWhatsAppMessage(
  config: BakeryConfig,
  form: CustomCakeFormState,
): string {
  const flavorText =
    form.flavor === 'Other' && form.customFlavorDetail.trim()
      ? `Other (${form.customFlavorDetail.trim()})`
      : form.flavor;

  const lines: string[] = [
    `Hello ${config.businessName}! I would like to request a *Custom Cake Quote*:`,
    '',
    `*Occasion:* ${form.occasion.trim() || 'Celebration'}`,
    `*Flavor:* ${flavorText}`,
    `*Preferred Size:* ${form.size}`,
    `*Estimated Guests:* ${form.guests.trim() || 'Not specified'}`,
    `*Date Needed:* ${formatReadableDate(form.dateNeeded)}`,
  ];

  if (form.cakeMessage.trim()) {
    lines.push(`*Message on Cake:* "${form.cakeMessage.trim()}"`);
  }
  if (form.designNotes.trim()) {
    lines.push(`*Design & Color Notes:* ${form.designNotes.trim()}`);
  }
  if (form.customerName.trim() || form.customerPhone.trim()) {
    lines.push('');
    if (form.customerName.trim()) {
      lines.push(`*Customer Name:* ${form.customerName.trim()}`);
    }
    if (form.customerPhone.trim()) {
      lines.push(`*Phone:* ${form.customerPhone.trim()}`);
    }
  }

  lines.push('');
  lines.push('I will attach my reference photo right here in the chat. Thank you!');

  return lines.join('\n');
}
