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

export interface SplitCompareProps {
  ctaUrl: string;
}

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

export const CartPingSplitCompare: React.FC<SplitCompareProps> = ({ ctaUrl = 'cartping.primeedge.app' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 635], [0, 100], { extrapolateRight: 'clamp' });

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
            backgroundColor: 'rgba(16,185,129,0.14)',
            border: '1px solid rgba(16,185,129,0.4)',
            color: C.brandLight,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          EMAIL VS WHATSAPP
        </div>
      </div>

      {/* SCENE 1 (0 - 3.83s = 115 frames) */}
      <Sequence from={0} durationInFrames={115}>
        <Sequence from={4}>
          <Audio src={staticFile('audio/split-1.mp3')} volume={1} />
        </Sequence>
        <SplitHook fps={fps} />
      </Sequence>

      {/* SCENE 2 (3.83s - 14.67s = 325 frames) */}
      <Sequence from={115} durationInFrames={325}>
        <Sequence from={6}>
          <Audio src={staticFile('audio/split-2.mp3')} volume={1} />
        </Sequence>
        <Sequence from={145}>
          <Audio src={staticFile('audio/sfx-wa-ping.mp3')} volume={0.34} />
        </Sequence>
        <Sequence from={265}>
          <Audio src={staticFile('audio/sfx-cash.mp3')} volume={0.35} />
        </Sequence>
        <SplitBattle fps={fps} />
      </Sequence>

      {/* SCENE 3 (14.67s - 21.17s = 195 frames) */}
      <Sequence from={440} durationInFrames={195}>
        <Sequence from={6}>
          <Audio src={staticFile('audio/split-3.mp3')} volume={1} />
        </Sequence>
        <SplitClose fps={fps} ctaUrl={ctaUrl} />
      </Sequence>

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 8,
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #10b981, #34d399)',
        }}
      />
    </AbsoluteFill>
  );
};

const SplitHook: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 12 } });
  const fadeOut = interpolate(frame, [96, 115], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 60px 80px', opacity: fadeOut }}>
      <div style={{ textAlign: 'center', opacity: enter, transform: `scale(${0.92 + 0.08 * enter})` }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: C.brandLight, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 20 }}>
          Why Your Recovery Flow Underperforms
        </div>
        <h1 style={{ fontSize: 82, fontWeight: 900, lineHeight: 1.05, margin: 0, letterSpacing: -2.5 }}>
          Same Dropped Cart.
          <br />
          <span style={{ color: C.brandLight }}>Two Totally Different Outcomes.</span>
        </h1>
      </div>
    </AbsoluteFill>
  );
};

const SplitBattle: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const topEnter = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const botEnter = spring({ frame: frame - 130, fps, config: { damping: 14 } });
  const wonBadge = spring({ frame: frame - 255, fps, config: { damping: 12 } });
  const fadeOut = interpolate(frame, [305, 325], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '130px 48px 70px', gap: 26, opacity: fadeOut }}>
      {/* TOP HALF: EMAIL FAIL */}
      <div
        style={{
          opacity: topEnter,
          transform: `translateY(${(1 - topEnter) * 28}px)`,
          backgroundColor: '#0f172a',
          border: '2px solid rgba(244,63,94,0.55)',
          borderRadius: 32,
          padding: '32px 32px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 22, fontWeight: 900, color: C.rose, letterSpacing: 1.5 }}>EMAIL RECOVERY • PROMOTIONS TAB</span>
          <span style={{ fontSize: 22, fontWeight: 800, fontFamily: 'monospace', color: '#fda4af' }}>98% UNOPENED</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, opacity: 0.72 }}>
          <div style={{ backgroundColor: '#1e293b', borderRadius: 16, padding: '16px 20px', fontSize: 22, color: C.muted }}>
            Promotions (4,218 unread) • 50% OFF FLASH SALE
          </div>
          <div style={{ backgroundColor: '#1e293b', borderRadius: 16, padding: '18px 20px', fontSize: 24, fontWeight: 700, borderLeft: '6px solid #f43f5e' }}>
            Your Store: &ldquo;Did you forget something?&rdquo; <span style={{ color: C.muted, fontWeight: 500 }}>— Ignored</span>
          </div>
          <div style={{ backgroundColor: '#1e293b', borderRadius: 16, padding: '16px 20px', fontSize: 22, color: C.muted }}>
            Spam • Weekly Digest & Receipts
          </div>
        </div>

        <div style={{ fontSize: 28, fontWeight: 900, color: '#fda4af' }}>Result: $0 Recovered</div>
      </div>

      {/* VS DIVIDER */}
      <div style={{ textAlign: 'center', fontSize: 22, fontWeight: 900, color: C.muted, letterSpacing: 3 }}>
        VERSUS
      </div>

      {/* BOTTOM HALF: WHATSAPP WIN */}
      <div
        style={{
          opacity: botEnter,
          transform: `translateY(${(1 - botEnter) * 28}px)`,
          backgroundColor: '#022c22',
          border: `2px solid ${C.brand}`,
          borderRadius: 32,
          padding: '32px 32px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 24px 55px rgba(16,185,129,0.22)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 22, fontWeight: 900, color: C.brandLight, letterSpacing: 1.5 }}>CARTPING • WHATSAPP LOCK SCREEN</span>
          <span style={{ fontSize: 22, fontWeight: 800, fontFamily: 'monospace', color: C.brandLight }}>94% OPEN RATE</span>
        </div>

        <div style={{ backgroundColor: '#ffffff', color: '#0f172a', borderRadius: 22, padding: '22px 24px', fontSize: 24, lineHeight: 1.4, boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>
          <strong>Hey Maya!</strong> Saved your <strong>Glow Serum ($65)</strong> — tap here to finish in 10s →{' '}
          <span style={{ color: '#027eb5', textDecoration: 'underline', fontWeight: 700 }}>pay.store/c/88</span>
        </div>

        <div
          style={{
            opacity: wonBadge,
            transform: `scale(${0.9 + 0.1 * wonBadge})`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 30, fontWeight: 900, color: C.brandLight }}>Result: Order Confirmed ✓</span>
          <span style={{ fontSize: 34, fontWeight: 900, fontFamily: 'monospace', color: '#ffffff' }}>+$65.00</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SplitClose: React.FC<{ fps: number; ctaUrl: string }> = ({ fps, ctaUrl }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 58px 80px' }}>
      <div style={{ textAlign: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 28}px)` }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: C.brandLight, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 18 }}>
          Shopify • Stripe • WooCommerce
        </div>
        <h2 style={{ fontSize: 72, fontWeight: 900, lineHeight: 1.08, margin: '0 0 42px', letterSpacing: -2 }}>
          Pay <span style={{ color: C.brandLight }}>$0</span> Until Your First{' '}
          <span style={{ color: C.brandLight }}>$100</span> Recovered.
        </h2>
        <AnimatedLogoBadge ctaUrl={ctaUrl} />
      </div>
    </AbsoluteFill>
  );
};
