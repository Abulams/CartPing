import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from 'remotion';
import { AnimatedLogoBadge, CartPingBrandLockup } from './components/CartPingLogo';

const C = {
  bg: '#020617',
  card: '#0f172a',
  border: '#1e293b',
  brand: '#10b981',
  brandLight: '#34d399',
  rose: '#f43f5e',
  text: '#f8fafc',
  muted: '#94a3b8',
};

export const CartPingPastor: React.FC<{ ctaUrl?: string }> = ({ ctaUrl = 'cartping.primeedge.app' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 780], [0, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        color: C.text,
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 48, left: 52, right: 52, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 20 }}>
        <CartPingBrandLockup size={44} fontSize={28} />
        <div
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: frame < 405 ? 'rgba(244,63,94,0.18)' : 'rgba(16,185,129,0.16)',
            border: `1px solid ${frame < 405 ? 'rgba(244,63,94,0.5)' : 'rgba(16,185,129,0.45)'}`,
            color: frame < 405 ? '#fda4af' : C.brandLight,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          {frame < 405 ? 'STOP AD WASTE' : 'PASTOR RECOVERY'}
        </div>
      </div>

      {/* P — 0s to 5.33s (160 frames) */}
      <Sequence from={0} durationInFrames={160}>
        <Sequence from={3}>
          <Audio src={staticFile('audio/pastor-1.mp3')} volume={1} />
        </Sequence>
        <Sequence from={4}>
          <Audio src={staticFile('audio/sfx-bleep.mp3')} volume={0.28} />
        </Sequence>
        <PastorHook fps={fps} />
      </Sequence>

      {/* A — 5.33s to 13.50s (245 frames) */}
      <Sequence from={160} durationInFrames={245}>
        <Sequence from={5}>
          <Audio src={staticFile('audio/pastor-2.mp3')} volume={1} />
        </Sequence>
        <PastorAmplify fps={fps} />
      </Sequence>

      {/* S + T + O + R — 13.50s to 26.00s (375 frames) */}
      <Sequence from={405} durationInFrames={375}>
        <Sequence from={5}>
          <Audio src={staticFile('audio/pastor-3.mp3')} volume={1} />
        </Sequence>
        <Sequence from={70}>
          <Audio src={staticFile('audio/sfx-wa-ping.mp3')} volume={0.34} />
        </Sequence>
        <Sequence from={180}>
          <Audio src={staticFile('audio/sfx-cash.mp3')} volume={0.35} />
        </Sequence>
        <PastorOffer fps={fps} ctaUrl={ctaUrl} />
      </Sequence>

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 8,
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #f43f5e, #10b981, #34d399)',
        }}
      />
    </AbsoluteFill>
  );
};

const PastorHook: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 180 } });
  const fadeOut = interpolate(frame, [142, 160], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 56px 80px', opacity: fadeOut }}>
      <div
        style={{
          position: 'absolute',
          width: 820,
          height: 520,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244,63,94,0.28) 0%, rgba(2,6,23,0) 70%)',
          filter: 'blur(40px)',
        }}
      />
      <div style={{ textAlign: 'center', transform: `scale(${0.82 + 0.18 * slam})`, opacity: slam }}>
        <div
          style={{
            display: 'inline-block',
            backgroundColor: C.rose,
            color: '#ffffff',
            padding: '10px 28px',
            borderRadius: 14,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 2,
            marginBottom: 28,
          }}
        >
          STOP SCROLLING • SHOPIFY BRANDS
        </div>
        <h1 style={{ fontSize: 78, fontWeight: 900, lineHeight: 1.05, margin: 0, letterSpacing: -2.5 }}>
          You Just Burned
          <br />
          <span style={{ color: C.rose, fontSize: 112 }}>-$200 Today</span>
          <br />
          on Paid Ads.
        </h1>
      </div>
    </AbsoluteFill>
  );
};

const PastorAmplify: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const c1 = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const c2 = spring({ frame: frame - 75, fps, config: { damping: 14 } });
  const burn = Math.round(interpolate(frame, [20, 210], [200, 6000], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const fadeOut = interpolate(frame, [225, 245], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '140px 52px 80px', gap: 28, opacity: fadeOut }}>
      <div style={{ textAlign: 'center', marginBottom: 10 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: '#fda4af', letterSpacing: 1.8 }}>WHY AD ROAS BLEEDS EVERY MONTH</div>
        <div style={{ fontSize: 82, fontWeight: 900, fontFamily: 'monospace', color: C.rose, marginTop: 8 }}>
          -${burn.toLocaleString()} / MO
        </div>
      </div>

      <div
        style={{
          opacity: c1,
          transform: `translateX(${(1 - c1) * -35}px)`,
          backgroundColor: C.card,
          border: '2px solid rgba(244,63,94,0.5)',
          borderRadius: 28,
          padding: '32px 34px',
        }}
      >
        <div style={{ fontSize: 54, fontWeight: 900, color: C.rose }}>70% Checkout Drop</div>
        <div style={{ fontSize: 26, color: C.muted, marginTop: 8 }}>High-intent shoppers bounce right before paying.</div>
      </div>

      <div
        style={{
          opacity: c2,
          transform: `translateX(${(1 - c2) * 35}px)`,
          backgroundColor: C.card,
          border: '2px solid rgba(244,63,94,0.5)',
          borderRadius: 28,
          padding: '32px 34px',
        }}
      >
        <div style={{ fontSize: 54, fontWeight: 900, color: '#fda4af' }}>98% Emails Unopened</div>
        <div style={{ fontSize: 26, color: C.muted, marginTop: 8 }}>Recovery flows die silently inside Promotions & Spam.</div>
      </div>
    </AbsoluteFill>
  );
};

const PastorOffer: React.FC<{ fps: number; ctaUrl: string }> = ({ fps, ctaUrl }) => {
  const frame = useCurrentFrame(); // 0..375
  const pingDrop = spring({ frame: frame - 55, fps, config: { damping: 12 } });
  const cashPop = spring({ frame: frame - 165, fps, config: { damping: 12 } });
  const offerPop = spring({ frame: frame - 225, fps, config: { damping: 13 } });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '135px 52px 75px', gap: 26 }}>
      {/* Story / System */}
      <div
        style={{
          opacity: pingDrop,
          transform: `translateY(${(1 - pingDrop) * 28}px)`,
          backgroundColor: '#022c22',
          border: `2px solid ${C.brand}`,
          borderRadius: 30,
          padding: '30px 32px',
          boxShadow: '0 22px 50px rgba(16,185,129,0.22)',
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 800, color: C.brandLight, fontFamily: 'monospace', marginBottom: 12 }}>
          WHATSAPP LOCK SCREEN • 30M GUARD
        </div>
        <div style={{ backgroundColor: '#ffffff', color: '#0f172a', borderRadius: 20, padding: '20px 22px', fontSize: 24, lineHeight: 1.4 }}>
          <strong>Hey!</strong> Your cart is still reserved — tap here to finish in 10s →{' '}
          <span style={{ color: '#027eb5', textDecoration: 'underline', fontWeight: 700 }}>pay.store/r/41</span>
        </div>
      </div>

      {/* Transformation */}
      <div
        style={{
          opacity: cashPop,
          transform: `scale(${0.92 + 0.08 * cashPop})`,
          backgroundColor: C.card,
          border: `2px solid ${C.brand}`,
          borderRadius: 26,
          padding: '26px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: 20, color: C.muted, fontWeight: 700 }}>TODAY&apos;S RECOVERED SALES</div>
          <div style={{ fontSize: 32, fontWeight: 900, marginTop: 4 }}>Turn Dead Carts Into Cash</div>
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, fontFamily: 'monospace', color: C.brandLight }}>+$410 ✓</div>
      </div>

      {/* Offer & Response */}
      <div style={{ opacity: offerPop, transform: `translateY(${(1 - offerPop) * 22}px)`, textAlign: 'center', marginTop: 10 }}>
        <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.1, marginBottom: 26 }}>
          Pay <span style={{ color: C.brandLight }}>$0</span> Until{' '}
          <span style={{ color: C.brandLight }}>$100</span> Recovered.
        </div>
        <AnimatedLogoBadge ctaUrl={ctaUrl} />
      </div>
    </AbsoluteFill>
  );
};
