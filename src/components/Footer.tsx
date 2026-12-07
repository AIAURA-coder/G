import { useState } from 'react';
import {
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  Instagram,
  MapPin,
  Share2,
  Truck,
} from 'lucide-react';
import type { BakeryConfig, DayKey } from '../types';
import {
  buildGoogleMapsDirectionsUrl,
  formatTime24To12,
} from '../utils/bakery';

interface FooterProps {
  config: BakeryConfig;
  todayKey: DayKey;
}

export function Footer({ config, todayKey }: FooterProps) {
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared'>('idle');
  const directionsUrl = buildGoogleMapsDirectionsUrl(config.address);
  const cleanInstagram = config.instagramHandle.trim().replace(/^@/, '');

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: config.businessName,
      text: `${config.businessName} — ${config.tagline}`,
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        setShareState('shared');
        setTimeout(() => setShareState('idle'), 2500);
        return;
      } catch {
        // User canceled or Web Share unsupported in iframe; fall back to copy
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareState('copied');
      setTimeout(() => setShareState('idle'), 2500);
    } catch {
      // Clipboard blocked; leave idle
    }
  };

  return (
    <footer className="border-t border-[#EAE2D9] bg-white mt-12 pb-28 sm:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Column 1: Visit & Directions */}
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1F1714]">
              {config.businessName}
            </h2>
            <p className="mt-1 text-sm text-[#6E5D55] leading-relaxed">
              {config.tagline}
            </p>
          </div>

          <div className="flex items-start gap-2.5 text-sm text-[#1F1714]">
            <MapPin
              className="w-4 h-4 text-[var(--brand)] shrink-0 mt-1"
              aria-hidden="true"
            />
            <div>
              <p className="leading-relaxed">{config.address}</p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
              >
                <span>Get directions</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#EAE2D9] bg-[#FBF8F4] hover:bg-[#F3ECE4] text-sm font-semibold text-[#1F1714] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {shareState === 'copied' || shareState === 'shared' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>{shareState === 'copied' ? 'Link copied' : 'Shared'}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
                  <span>Share this page</span>
                </>
              )}
            </button>

            {cleanInstagram && (
              <a
                href={`https://instagram.com/${encodeURIComponent(cleanInstagram)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#EAE2D9] bg-white hover:bg-[#FBF8F4] text-sm font-semibold text-[#1F1714] inline-flex items-center gap-2 transition-colors"
              >
                <Instagram className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
                <span>@{cleanInstagram}</span>
              </a>
            )}
          </div>
        </div>

        {/* Column 2: Opening Hours Table */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#1F1714]">
              Opening hours ({config.timezone.replace('_', ' ')})
            </h3>
          </div>

          <div className="rounded-2xl border border-[#EAE2D9] overflow-hidden bg-[#FBF8F4]">
            <table className="w-full text-sm">
              <tbody>
                {config.openingHours.map((row) => {
                  const isToday = row.key === todayKey;
                  return (
                    <tr
                      key={row.key}
                      className={`border-b last:border-b-0 border-[#EAE2D9] ${
                        isToday ? 'bg-[var(--brand-soft)] font-semibold text-[#1F1714]' : 'text-[#5A4B44]'
                      }`}
                    >
                      <td className="px-3.5 py-2 flex items-center gap-2">
                        <span>{row.label}</span>
                        {isToday && (
                          <span className="text-[11px] font-semibold text-[var(--brand)]">
                            Today
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2 text-right tabular-nums">
                        {row.hours
                          ? `${formatTime24To12(row.hours.open)} – ${formatTime24To12(row.hours.close)}`
                          : 'Closed'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Column 3: Delivery & Payment Info */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#1F1714]">
                Delivery &amp; Pickup
              </h3>
            </div>
            <p className="text-sm text-[#6E5D55] leading-relaxed">
              {config.deliveryInfo}
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#F1EAE1]">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[var(--brand)]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#1F1714]">Payments</h3>
            </div>
            <p className="text-sm text-[#6E5D55] leading-relaxed">
              {config.paymentInfo}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
