import React from 'react';
import type { OrderCopy } from '../../utils/orderCopy';
import type { WeeklyHours } from '../../utils/openingHours';
import ShopStatusBadge from './ShopStatusBadge';
import { shopInitials } from '../../shared/ShopLogo';

interface ShopIntroProps {
  name: string;
  logoUrl: string | null;
  address?: { street?: string; postcode?: string; city?: string };
  openingHours?: WeeklyHours;
  timeZone?: string;
  /** True when the cover banner is shown above: the logo badge then overlaps its bottom edge */
  overlapsHero: boolean;
  copy: OrderCopy;
  /** Offline shops never read as open, whatever their opening hours say */
  offline?: boolean;
  /** Orders are paused: the pill says so instead of the opening-hours status */
  paused?: boolean;
  /** A dated closure is active right now: the pill reads closed, whatever the opening hours say */
  closed?: boolean;
  lastOrdersMinutes?: number;
  canOrderLater?: boolean;
}

/**
 * ShopIntro — the shop's identity block under the cover banner: a round logo badge that
 * overlaps the banner, the shop name, address line, open/closed status pill.
 */
const ShopIntro: React.FC<ShopIntroProps> = ({
  name,
  logoUrl,
  address,
  openingHours,
  timeZone,
  overlapsHero,
  copy,
  offline,
  paused,
  closed,
  lastOrdersMinutes,
  canOrderLater,
}) => {
  const place = [address?.street, address?.city].map((p) => p?.trim()).filter(Boolean).join(', ');

  return (
    <section className="bg-white" data-testid="shop-intro">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* The row starts below the banner; only the badge reaches up into it (negative margin),
            so the name and buttons never sit on top of the picture */}
        <div className={`flex flex-wrap items-end gap-x-5 gap-y-3 lg:flex-nowrap ${overlapsHero ? 'pt-0' : 'pt-6'}`}>
          {/* Logo badge */}
          <div
            className={`relative z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-white shadow-[0_4px_16px_rgba(31,26,23,0.15)] md:h-28 md:w-28 md:border-4 ${
              overlapsHero ? '-mt-[12px] md:-mt-[42px] md:self-start' : ''
            }`}
          >
            {logoUrl ? (
              <img src={logoUrl} alt={name} className="h-[74%] w-[74%] object-contain" />
            ) : (
              <span className="flex h-full w-full items-center justify-center bg-[var(--brand-accent)] text-lg font-bold text-[var(--brand-on-accent)] md:text-3xl">
                {shopInitials(name)}
              </span>
            )}
          </div>

          {/* Name + address: own row on phones, beside the badge from md */}
          <div className={`order-3 w-full min-w-0 md:order-none md:w-auto md:flex-1 md:pb-1 ${overlapsHero ? 'md:self-start md:pt-4' : ''}`}>
            <h1 className="font-display text-[28px] font-semibold leading-tight text-gray-900 md:text-[34px]">
              {name}
            </h1>
            {place && <p className="mt-0.5 truncate text-[15px] text-[#5c524b]">{place}</p>}
          </div>

          {/* Status pill: under the name on phones and
              tablets (so a long address keeps its room), on the right beside the name from lg */}
          <div
            className={`order-4 flex w-full flex-wrap items-center gap-2 text-[13px] md:pl-[132px] md:text-sm lg:order-none lg:ml-auto lg:w-auto lg:shrink-0 lg:justify-end lg:pb-1 lg:pl-0 ${
              overlapsHero ? 'lg:self-start lg:pt-6' : ''
            }`}
          >
            <ShopStatusBadge copy={copy} openingHours={openingHours} timeZone={timeZone} offline={offline} paused={paused} closed={closed} lastOrdersMinutes={lastOrdersMinutes} canOrderLater={canOrderLater} />
          </div>
        </div>
        <div className="pb-5" />
      </div>
    </section>
  );
};

export default ShopIntro;
