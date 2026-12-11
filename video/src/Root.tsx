import React from 'react';
import { Composition, Still } from 'remotion';
import { CartPingDemo, CartPingDemoProps } from './CartPingDemo';
import { CartPingLeakCounter } from './CartPingLeakCounter';
import { CartPingSplitCompare } from './CartPingSplitCompare';
import { CartPingSpeedrun } from './CartPingSpeedrun';
import { CartPingLogoStill } from './components/CartPingLogo';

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
      {/* 1. 34-second Core Demo (1080x1920 @ 30fps = 1020 frames) */}
      <Composition
        id="CartPingDemo"
        component={CartPingDemo}
        durationInFrames={1020}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />

      {/* 2. 34-second Widescreen Core Demo (1920x1080 @ 30fps) */}
      <Composition
        id="CartPingDemoWide"
        component={CartPingDemo}
        durationInFrames={1020}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultProps}
      />

      {/* 3. Loss-Aversion Revenue Leak Counter (19.5s = 585 frames) */}
      <Composition
        id="CartPingLeakCounter"
        component={CartPingLeakCounter}
        durationInFrames={585}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />

      {/* 4. Split-Screen Email vs WhatsApp Battle (21.17s = 635 frames) */}
      <Composition
        id="CartPingSplitCompare"
        component={CartPingSplitCompare}
        durationInFrames={635}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />

      {/* 5. 60-Second Founder Setup Speedrun (24s = 720 frames) */}
      <Composition
        id="CartPingSpeedrun"
        component={CartPingSpeedrun}
        durationInFrames={720}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />

      {/* 6. High-Res Social Brand Avatar (1024x1024 PNG) */}
      <Still id="CartPingLogoAvatar" component={CartPingLogoStill} width={1024} height={1024} />
    </>
  );
};
