import React from 'react';
import { Composition } from 'remotion';
import { CartPingDemo, CartPingDemoProps } from './CartPingDemo';

export const RemotionRoot: React.FC = () => {
  const defaultProps: CartPingDemoProps = {
    storeName: 'Lumina Skin Studio',
    buyerName: 'Sarah',
    productName: 'Hydra-Glow Serum Set',
    priceFormatted: '$65.00',
    platform: 'Shopify',
    isPersonalized: false,
    ctaUrl: 'cartping.primeedge.app',
  };

  return (
    <>
      {/* 34-second Vertical Demo (1080x1920 @ 30fps = 1020 frames) for WhatsApp / Reels / TikTok / X */}
      <Composition
        id="CartPingDemo"
        component={CartPingDemo}
        durationInFrames={1020}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />

      {/* 34-second Widescreen Demo (1920x1080 @ 30fps) for Loom-style DMs / LinkedIn / Website */}
      <Composition
        id="CartPingDemoWide"
        component={CartPingDemo}
        durationInFrames={1020}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultProps}
      />
    </>
  );
};
