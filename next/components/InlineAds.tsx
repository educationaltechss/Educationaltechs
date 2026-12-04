"use client";

import LazyAd from "./LazyAd";
import { ADSENSE_CLIENT, AD_SLOTS } from "@/src/config/ads";

interface InlineAdsProps {
  slot?: string;
  client?: string;
  eager?: boolean;
}

export default function InlineAds({
  slot = AD_SLOTS.inArticle,
  client = ADSENSE_CLIENT,
  eager = false,
}: InlineAdsProps) {
  return (
    <LazyAd
      client={client}
      slot={slot}
      variant="in-article"
      eager={eager}
    />
  );
}