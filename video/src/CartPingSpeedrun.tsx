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

export interface SpeedrunProps {
  ctaUrl: string;
}

const C = {
  bg: '#020617',
  card: '#0f172a',
  border: '#1e293b',
  brand: '#10b981',
  brandLight: '#34d399',
  amber: '#f59e0b',
  text: '#f8fafc',
  muted: '#94a3b8',
};

export const CartPingSpeedrun: React.FC<SpeedrunProps> = ({ ctaUrl = 'cartping.primeedge.app' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 720], [0, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        color: C.text,
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 52, left: 52, right: 52, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 20 }}>
        <CartPingBrandLockup size={44} fontSize={28} />
        <div
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(16,185,129,0.16)',
            border: '1px solid rgba(16,185,129,0.45)',
            color: C.brandLight,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          60-SECOND SETUP
        </div>
      </div>

      {/* SCENE 1 (0 - 5.0s = 150 frames) */}
      <Sequence from={0} durationInFrames={150}>
        <Sequence from={4}>
          <Audio src={staticFile('audio/speed-1.mp3')} volume={1} />
        </Sequence>
        <SpeedHook fps={fps} />
      </Sequence>

      {/* SCENE 2 (5.0s - 17.67s = 380 frames) */}
      <Sequence from={150} durationInFrames={380}>
        <Sequence from={6}>
          <Audio src={staticFile('audio/speed-2.mp3')} volume={1} />
        </Sequence>
        <Sequence from={24}>
          <Audio src={staticFile('audio/sfx-bleep.mp3')} volume={0.26} />
        </Sequence>
        <Sequence from={140}>
          <Audio src={staticFile('audio/sfx-wa-ping.mp3')} volume={0.32} />
        </Sequence>
        <Sequence from={290}>
          <Audio src={staticFile('audio/sfx-cash.mp3')} volume={0.34} />
        </Sequence>
        <SpeedSteps fps={fps} ctaUrl={ctaUrl} />
      </Sequence>

      {/* SCENE 3 (17.67s - 24.0s = 190 frames) */}
      <Sequence from={530} durationInFrames={190}>
        <Sequence from={6}>
          <Audio src={staticFile('audio/speed-3.mp3')} volume={1} />
        </Sequence>
        <SpeedClose fps={fps} ctaUrl={ctaUrl} />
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

const SpeedHook: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 13 } });
  const fadeOut = interpolate(frame, [130, 150], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 56px 80px', opacity: fadeOut }}>
      <div style={{ textAlign: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 32}px)` }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: C.amber, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 20 }}>
          Zero Meta Business API Wait Times
        </div>
        <h1 style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.07, margin: 0, letterSpacing: -2 }}>
          No Developers.
          <br />
          No API Approvals.
          <br />
          <span style={{ color: C.brandLight }}>Live in 60 Seconds.</span>
        </h1>
      </div>
    </AbsoluteFill>
  );
};

const SpeedSteps: React.FC<{ fps: number; ctaUrl: string }> = ({ fps, ctaUrl }) => {
  const frame = useCurrentFrame(); // 0..380
  const sec = Math.min(60, Math.round(interpolate(frame, [0, 320], [0, 60], { extrapolateRight: 'clamp' })));
  const s1 = spring({ frame: frame - 10, fps, config: { damping: 13 } });
  const s2 = spring({ frame: frame - 125, fps, config: { damping: 13 } });
  const s3 = spring({ frame: frame - 255, fps, config: { damping: 13 } });
  const scanY = interpolate(frame % 50, [0, 25, 50], [8, 128, 8]);
  const fadeOut = interpolate(frame, [358, 380], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', padding: '135px 52px 75px', gap: 24, opacity: fadeOut }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 900 }}>Store Setup Speedrun</span>
        <span
          style={{
            fontSize: 32,
            fontWeight: 900,
            fontFamily: 'monospace',
            color: C.brandLight,
            backgroundColor: '#022c22',
            border: `2px solid ${C.brand}`,
            borderRadius: 16,
            padding: '10px 22px',
          }}
        >
          00:{sec < 10 ? `0${sec}` : sec}
        </span>
      </div>

      {/* Step 1: Webhook */}
      <div
        style={{
          opacity: s1,
          transform: `translateX(${(1 - s1) * -32}px)`,
          backgroundColor: C.card,
          border: `2px solid ${frame < 130 ? C.brandLight : C.border}`,
          borderRadius: 28,
          padding: '28px 30px',
        }}
      >
        <div style={{ fontSize: 18, fontFamily: 'monospace', color: C.brandLight, fontWeight: 800 }}>STEP 01 • SHOPIFY / STRIPE / WOO</div>
        <div style={{ fontSize: 30, fontWeight: 900, marginTop: 8 }}>Paste Webhook URL</div>
        <div
          style={{
            marginTop: 14,
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: 14,
            padding: '14px 18px',
            fontFamily: 'monospace',
            fontSize: 20,
            color: '#e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>https://{ctaUrl}/wh/shopify</span>
          <span style={{ color: C.brandLight }}>✓ PASTED</span>
        </div>
      </div>

      {/* Step 2: QR Scan */}
      <div
        style={{
          opacity: s2,
          transform: `translateX(${(1 - s2) * -32}px)`,
          backgroundColor: C.card,
          border: `2px solid ${frame >= 130 && frame < 260 ? C.brandLight : C.border}`,
          borderRadius: 28,
          padding: '28px 30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontFamily: 'monospace', color: C.brandLight, fontWeight: 800 }}>STEP 02 • 10-SECOND LINK</div>
          <div style={{ fontSize: 30, fontWeight: 900, marginTop: 8 }}>Scan WhatsApp QR</div>
          <div style={{ fontSize: 22, color: C.muted, marginTop: 8 }}>
            Sends straight from your store&apos;s own number ✓
          </div>
        </div>
        {/* Animated Scanner QR Box */}
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: 20,
            backgroundColor: '#ffffff',
            position: 'relative',
            padding: 14,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 6,
            flexShrink: 0,
            overflow: 'hidden',
          }}
        >
          {[1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1].map((v, idx) => (
            <div key={idx} style={{ backgroundColor: v ? '#020617' : '#e2e8f0', borderRadius: 4 }} />
          ))}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: scanY,
              height: 5,
              backgroundColor: C.brand,
              boxShadow: '0 0 14px #10b981',
            }}
          />
        </div>
      </div>

      {/* Step 3: Auto-Recover */}
      <div
        style={{
          opacity: s3,
          transform: `scale(${0.92 + 0.08 * s3})`,
          backgroundColor: '#022c22',
          border: `2px solid ${C.brand}`,
          borderRadius: 28,
          padding: '28px 30px',
          boxShadow: '0 18px 44px rgba(16,185,129,0.25)',
        }}
      >
        <div style={{ fontSize: 18, fontFamily: 'monospace', color: C.brandLight, fontWeight: 800 }}>STEP 03 • SMART AUTOPILOT</div>
        <div style={{ fontSize: 30, fontWeight: 900, marginTop: 8 }}>Paid Buyers Auto-Skipped • Dropped Carts Pinned</div>
        <div style={{ fontSize: 34, fontWeight: 900, fontFamily: 'monospace', color: C.brandLight, marginTop: 10 }}>
          +$120.00 Recovered Today ✓
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SpeedClose: React.FC<{ fps: number; ctaUrl: string }> = ({ fps, ctaUrl }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 58px 80px' }}>
      <div style={{ textAlign: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 26}px)` }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: C.brandLight, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 18 }}>
          Ready in Under One Minute
        </div>
        <h2 style={{ fontSize: 70, fontWeight: 900, lineHeight: 1.08, margin: '0 0 42px', letterSpacing: -2 }}>
          Pay <span style={{ color: C.brandLight }}>$0</span> Until You Make{' '}
          <span style={{ color: C.brandLight }}>$100</span>.
        </h2>
        <AnimatedLogoBadge ctaUrl={ctaUrl} />
      </div>
    </AbsoluteFill>
  );
};
