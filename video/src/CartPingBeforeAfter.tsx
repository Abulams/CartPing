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

export const CartPingBeforeAfter: React.FC<{ ctaUrl?: string }> = ({ ctaUrl = 'cartping.primeedge.app' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 725], [0, 100], { extrapolateRight: 'clamp' });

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
            backgroundColor: 'rgba(16,185,129,0.15)',
            border: '1px solid rgba(16,185,129,0.45)',
            color: C.brandLight,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          BEFORE → AFTER
        </div>
      </div>

      {/* HOOK — 0 to 5.67s (170 frames) */}
      <Sequence from={0} durationInFrames={170}>
        <Sequence from={3}>
          <Audio src={staticFile('audio/bab-1.mp3')} volume={1} />
        </Sequence>
        <Sequence from={3}>
          <Audio src={staticFile('audio/sfx-bleep.mp3')} volume={0.25} />
        </Sequence>
        <BabHook fps={fps} />
      </Sequence>

      {/* BEFORE -> AFTER — 5.67s to 15.50s (295 frames) */}
      <Sequence from={170} durationInFrames={295}>
        <Sequence from={5}>
          <Audio src={staticFile('audio/bab-2.mp3')} volume={1} />
        </Sequence>
        <Sequence from={145}>
          <Audio src={staticFile('audio/sfx-wa-ping.mp3')} volume={0.34} />
        </Sequence>
        <Sequence from={235}>
          <Audio src={staticFile('audio/sfx-cash.mp3')} volume={0.35} />
        </Sequence>
        <BabFlip fps={fps} />
      </Sequence>

      {/* BRIDGE — 15.50s to 24.17s (260 frames) */}
      <Sequence from={465} durationInFrames={260}>
        <Sequence from={5}>
          <Audio src={staticFile('audio/bab-3.mp3')} volume={1} />
        </Sequence>
        <BabBridge fps={fps} ctaUrl={ctaUrl} />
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

const BabHook: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const fadeOut = interpolate(frame, [152, 170], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 56px 80px', opacity: fadeOut }}>
      <div style={{ textAlign: 'center', opacity: enter, transform: `scale(${0.86 + 0.14 * enter})` }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: '#fda4af', letterSpacing: 1.8, marginBottom: 24 }}>
          EMAIL: IGNORED FOR DAYS
        </div>
        <h1 style={{ fontSize: 74, fontWeight: 900, lineHeight: 1.08, margin: '0 0 28px', letterSpacing: -2 }}>
          Why Do Buyers Ghost Emails, Yet Read WhatsApp in{' '}
          <span style={{ color: C.brandLight }}>10 Seconds?</span>
        </h1>
      </div>
    </AbsoluteFill>
  );
};

const BabFlip: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame(); // 0..295
  const isAfter = frame >= 135;
  const cardScale = spring({ frame: isAfter ? frame - 135 : frame, fps, config: { damping: 13 } });
  const cashPop = spring({ frame: frame - 225, fps, config: { damping: 12 } });
  const fadeOut = interpolate(frame, [275, 295], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '140px 52px 80px', opacity: fadeOut }}>
      <div
        style={{
          transform: `scale(${0.92 + 0.08 * cardScale})`,
          backgroundColor: isAfter ? '#022c22' : C.card,
          border: `3px solid ${isAfter ? C.brand : C.rose}`,
          borderRadius: 36,
          padding: '44px 38px',
          boxShadow: isAfter ? '0 28px 65px rgba(16,185,129,0.28)' : '0 22px 55px rgba(244,63,94,0.18)',
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2, color: isAfter ? C.brandLight : C.rose, marginBottom: 20 }}>
          {isAfter ? 'AFTER CARTPING • 2-WAY WHATSAPP' : 'BEFORE CARTPING • DEAD EMAIL FLOW'}
        </div>

        {!isAfter ? (
          <>
            <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.06, marginBottom: 28 }}>
              40 Dropped Carts
              <br />
              <span style={{ color: '#fda4af' }}>0 Replies</span>
            </div>
            <div style={{ backgroundColor: '#1e293b', borderRadius: 20, padding: '24px 26px', fontSize: 24, color: C.muted }}>
              Gmail Promotions (4,218 unread) — recovery links buried unseen for 72+ hours.
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.08, marginBottom: 24 }}>
              Back to Checkout
              <br />
              <span style={{ color: C.brandLight }}>In One Tap</span>
            </div>
            <div style={{ backgroundColor: '#ffffff', color: '#0f172a', borderRadius: 22, padding: '24px 26px', fontSize: 25, fontWeight: 600, marginBottom: 22 }}>
              &ldquo;Link worked, just paid! Thanks 🙌 ✓✓&rdquo;
            </div>
            <div style={{ opacity: cashPop, fontSize: 44, fontWeight: 900, fontFamily: 'monospace', color: C.brandLight }}>
              +$680.00 Recovered ✓
            </div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

const BabBridge: React.FC<{ fps: number; ctaUrl: string }> = ({ fps, ctaUrl }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 56px 80px' }}>
      <div style={{ textAlign: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 26}px)` }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: C.brandLight, letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: 18 }}>
          The 60-Second Bridge
        </div>
        <h2 style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.08, margin: '0 0 28px', letterSpacing: -2 }}>
          Scan 1 QR Code.
          <br />
          Pay <span style={{ color: C.brandLight }}>$0</span> Until <span style={{ color: C.brandLight }}>$100</span>.
        </h2>
        <div style={{ fontSize: 26, color: C.muted, marginBottom: 40, fontWeight: 600 }}>
          Shopify • Stripe • WooCommerce
        </div>
        <AnimatedLogoBadge ctaUrl={ctaUrl} />
      </div>
    </AbsoluteFill>
  );
};
