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
  amber: '#f59e0b',
  text: '#f8fafc',
  muted: '#94a3b8',
};

export const CartPingReceiptDrop: React.FC<{ ctaUrl?: string }> = ({ ctaUrl = 'cartping.primeedge.app' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 580], [0, 100], { extrapolateRight: 'clamp' });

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
            backgroundColor: frame < 135 ? 'rgba(244,63,94,0.18)' : 'rgba(16,185,129,0.16)',
            border: `1px solid ${frame < 135 ? 'rgba(244,63,94,0.45)' : 'rgba(16,185,129,0.45)'}`,
            color: frame < 135 ? '#fda4af' : C.brandLight,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          HIGH-TICKET RECOVERY
        </div>
      </div>

      {/* HOOK — 0 to 4.5s (135 frames) */}
      <Sequence from={0} durationInFrames={135}>
        <Sequence from={3}>
          <Audio src={staticFile('audio/receipt-1.mp3')} volume={1} />
        </Sequence>
        <Sequence from={3}>
          <Audio src={staticFile('audio/sfx-bleep.mp3')} volume={0.28} />
        </Sequence>
        <ReceiptHook fps={fps} />
      </Sequence>

      {/* AGITATE + CONCIERGE PING — 4.5s to 13.33s (265 frames) */}
      <Sequence from={135} durationInFrames={265}>
        <Sequence from={5}>
          <Audio src={staticFile('audio/receipt-2.mp3')} volume={1} />
        </Sequence>
        <Sequence from={125}>
          <Audio src={staticFile('audio/sfx-wa-ping.mp3')} volume={0.34} />
        </Sequence>
        <ReceiptConcierge fps={fps} />
      </Sequence>

      {/* PAYOFF — 13.33s to 19.33s (180 frames) */}
      <Sequence from={400} durationInFrames={180}>
        <Sequence from={5}>
          <Audio src={staticFile('audio/receipt-3.mp3')} volume={1} />
        </Sequence>
        <Sequence from={24}>
          <Audio src={staticFile('audio/sfx-cash.mp3')} volume={0.36} />
        </Sequence>
        <ReceiptConfirmed fps={fps} ctaUrl={ctaUrl} />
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

const ReceiptHook: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 175 } });
  const fadeOut = interpolate(frame, [118, 135], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 56px 80px', opacity: fadeOut }}>
      <div style={{ width: '100%', textAlign: 'center', transform: `scale(${0.84 + 0.16 * slam})`, opacity: slam }}>
        <div
          style={{
            backgroundColor: C.card,
            border: '3px solid rgba(244,63,94,0.65)',
            borderRadius: 34,
            padding: '44px 36px',
            boxShadow: '0 26px 60px rgba(244,63,94,0.22)',
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 900, color: '#fda4af', letterSpacing: 2 }}>
            CHECKOUT FAILED • CARD / KLARNA
          </div>
          <div style={{ fontSize: 108, fontWeight: 900, fontFamily: 'monospace', color: C.rose, margin: '14px 0', letterSpacing: -3 }}>
            $800.00
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: C.text }}>
            Cart Abandoned — 30 Minutes Ago
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ReceiptConcierge: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame(); // 0..265
  const mins = Math.max(0, Math.round(interpolate(frame, [10, 110], [30, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })));
  const msgPop = spring({ frame: frame - 115, fps, config: { damping: 12 } });
  const fadeOut = interpolate(frame, [245, 265], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '140px 52px 80px', gap: 28, opacity: fadeOut }}>
      <div
        style={{
          backgroundColor: C.card,
          border: `2px solid ${mins === 0 ? C.brand : C.amber}`,
          borderRadius: 26,
          padding: '28px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: mins === 0 ? C.brandLight : C.amber, fontFamily: 'monospace' }}>
            {mins === 0 ? 'STILL UNPAID • SENDING CONCIERGE PING' : 'SMART GUARD TIMER ACTIVE'}
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>No Spam Discounts Needed</div>
        </div>
        <div style={{ fontSize: 44, fontWeight: 900, fontFamily: 'monospace', color: mins === 0 ? C.brandLight : C.amber }}>
          {mins < 10 ? `00:0${mins}` : `00:${mins}`}
        </div>
      </div>

      <div
        style={{
          opacity: msgPop,
          transform: `translateY(${(1 - msgPop) * 32}px)`,
          backgroundColor: '#efeae2',
          color: '#0f172a',
          borderRadius: 32,
          padding: '32px 30px',
          border: `3px solid ${C.brand}`,
          boxShadow: '0 22px 50px rgba(0,0,0,0.45)',
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 800, color: '#075e54', marginBottom: 14 }}>
          WhatsApp • From Your Store&apos;s Own Number
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: 22, padding: '24px 26px', fontSize: 25, lineHeight: 1.45 }}>
          Hi! Noticed your <strong>$800</strong> checkout had a hiccup. Reply right here if you need help finishing with card or Klarna, or tap to resume:{' '}
          <span style={{ color: '#027eb5', textDecoration: 'underline', fontWeight: 700 }}>pay.store/r/800</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ReceiptConfirmed: React.FC<{ fps: number; ctaUrl: string }> = ({ fps, ctaUrl }) => {
  const frame = useCurrentFrame();
  const pop = spring({ frame, fps, config: { damping: 11 } });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 56px 80px' }}>
      <div style={{ width: '100%', textAlign: 'center', opacity: pop, transform: `scale(${0.88 + 0.12 * pop})` }}>
        <div
          style={{
            backgroundColor: '#022c22',
            border: `3px solid ${C.brand}`,
            borderRadius: 34,
            padding: '40px 34px',
            marginBottom: 42,
            boxShadow: '0 25px 60px rgba(16,185,129,0.28)',
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 900, color: C.brandLight, letterSpacing: 2 }}>
            1-TAP ORDER CONFIRMED ✓
          </div>
          <div style={{ fontSize: 100, fontWeight: 900, fontFamily: 'monospace', color: '#ffffff', margin: '10px 0' }}>
            +$800.00
          </div>
          <div style={{ fontSize: 26, color: '#a7f3d0', fontWeight: 700 }}>
            First $100 Recovered Free • Zero Risk
          </div>
        </div>

        <AnimatedLogoBadge ctaUrl={ctaUrl} />
      </div>
    </AbsoluteFill>
  );
};
