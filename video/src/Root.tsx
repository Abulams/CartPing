import React from 'react';
import { Composition } from 'remotion';
import { CartPingDemo, CartPingDemoProps } from './CartPingDemo';

export const RemotionRoot: React.FC = () => {
  const defaultProps: CartPingDemoProps = {
    storeName: "Kemi's Luxe Store",
    buyerName: 'Tunde',
    productName: 'Classic Linen Set',
    priceFormatted: '₦35,000',
    platform: 'Paystack',
    isPersonalized: false,
    ctaUrl: 'cartping-kappa.vercel.app',
  };

  return (
    <>
      {/* 45-second Vertical Demo (1080x1920 @ 30fps = 1350 frames) for WhatsApp / Reels / TikTok / X */}
      <Composition
        id="CartPingDemo"
        component={CartPingDemo}
        durationInFrames={1350}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />

      {/* 45-second Widescreen Demo (1920x1080 @ 30fps) for Loom-style DMs / LinkedIn / Website */}
      <Composition
        id="CartPingDemoWide"
        component={CartPingDemo}
        durationInFrames={1350}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultProps}
      />
    </>
  );
};
