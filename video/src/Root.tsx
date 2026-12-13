import React from 'react';
import { Composition, Still } from 'remotion';
import { CartPingDemo, CartPingDemoProps } from './CartPingDemo';
import { CartPingLeakCounter } from './CartPingLeakCounter';
import { CartPingSplitCompare } from './CartPingSplitCompare';
import { CartPingSpeedrun } from './CartPingSpeedrun';
import { CartPingPastor } from './CartPingPastor';
import { CartPingBeforeAfter } from './CartPingBeforeAfter';
import { CartPingReceiptDrop } from './CartPingReceiptDrop';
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
      <Composition
        id="CartPingDemo"
        component={CartPingDemo}
        durationInFrames={1020}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultProps}
      />
      <Composition
        id="CartPingDemoWide"
        component={CartPingDemo}
        durationInFrames={1020}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultProps}
      />
      <Composition
        id="CartPingLeakCounter"
        component={CartPingLeakCounter}
        durationInFrames={585}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />
      <Composition
        id="CartPingSplitCompare"
        component={CartPingSplitCompare}
        durationInFrames={635}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />
      <Composition
        id="CartPingSpeedrun"
        component={CartPingSpeedrun}
        durationInFrames={720}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />

      {/* New Irresistible 1-2s Hook Copywriting Framework Series */}
      <Composition
        id="CartPingPastor"
        component={CartPingPastor}
        durationInFrames={780}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />
      <Composition
        id="CartPingBeforeAfter"
        component={CartPingBeforeAfter}
        durationInFrames={725}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />
      <Composition
        id="CartPingReceiptDrop"
        component={CartPingReceiptDrop}
        durationInFrames={580}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ctaUrl: 'cartping.primeedge.app' }}
      />

      <Still id="CartPingLogoAvatar" component={CartPingLogoStill} width={1024} height={1024} />
    </>
  );
};
