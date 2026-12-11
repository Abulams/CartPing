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

export interface LeakCounterProps {
  ctaUrl: string;
}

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

export const CartPingLeakCounter: React.FC<LeakCounterProps> = ({ ctaUrl = 'cartping.primeedge.app' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 585], [0, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        color: C.text,
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 52,
          right: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        <CartPingBrandLockup size={44} fontSize={28} />
        <div
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: frame < 165 ? 'rgba(244,63,94,0.16)' : 'rgba(16,185,129,0.16)',
            border: `1px solid ${frame < 165 ? 'rgba(244,63,94,0.45)' : 'rgba(16,185,129,0.45)'}`,
            color: frame < 165 ? '#fda4af' : C.brandLight,
            fontSize: 18,
            fontWeight: 800,
          }}
        >
          {frame < 165 ? 'AD SPEND LEAK' : 'WHATSAPP AUTOPILOT'}
        </div>
      </div>

      {/* SCENE 1 (0 - 5.5s): LOSS AVERSION COUNTER */}
      <Sequence from={0} durationInFrames={165}>
        <Sequence from={4}>
          <Audio src={staticFile('audio/leak-1.mp3')} volume={1} />
        </Sequence>
        <Sequence from={40}>
          <Audio src={staticFile('audio/sfx-bleep.mp3')} volume={0.22} />
        </Sequence>
        <Sequence from={90}>
          <Audio src={staticFile('audio/sfx-bleep.mp3')} volume={0.22} />
        </Sequence>
        <LeakScene1 fps={fps} />
      </Sequence>

      {/* SCENE 2 (5.5s - 14.0s): LOCK SCREEN RECOVERY */}
      <Sequence from={165} durationInFrames={255}>
        <Sequence from={6}>
          <Audio src={staticFile('audio/leak-2.mp3')} volume={1} />
        </Sequence>
        <Sequence from={75}>
          <Audio src={staticFile('audio/sfx-wa-ping.mp3')} volume={0.32} />
        </Sequence>
        <Sequence from={180}>
          <Audio src={staticFile('audio/sfx-cash.mp3')} volume={0.34} />
        </Sequence>
        <LeakScene2 fps={fps} />
      </Sequence>

      {/* SCENE 3 (14.0s - 19.5s): PAY-AFTER-PROFIT */}
      <Sequence from={420} durationInFrames={165}>
        <Sequence from={6}>
          <Audio src={staticFile('audio/leak-3.mp3')} volume={1} />
        </Sequence>
        <LeakScene3 fps={fps} ctaUrl={ctaUrl} />
      </Sequence>

      {/* Progress Bar */}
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

const LeakScene1: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const lostDollars = Math.round(interpolate(frame, [8, 138], [84, 1480], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const pill1 = spring({ frame: frame - 22, fps, config: { damping: 13 } });
  const pill2 = spring({ frame: frame - 55, fps, config: { damping: 13 } });
  const pill3 = spring({ frame: frame - 90, fps, config: { damping: 13 } });
  const fadeOut = interpolate(frame, [145, 165], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '150px 56px 90px', opacity: fadeOut }}>
      <div
        style={{
          position: 'absolute',
          top: 260,
          width: 780,
          height: 460,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244,63,94,0.24) 0%, rgba(2,6,23,0) 70%)',
          filter: 'blur(40px)',
        }}
      />
      <div style={{ width: '100%', textAlign: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 30}px)` }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: '#fda4af', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 }}>
          Paid Ads Bring Clicks — Checkout Drops Them
        </div>
        <h1 style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.08, margin: '0 0 36px', letterSpacing: -2 }}>
          70% Quit Right Before Paying.
        </h1>

        <div
          style={{
            backgroundColor: 'rgba(15,23,42,0.95)',
            border: '2px solid rgba(244,63,94,0.55)',
            borderRadius: 34,
            padding: '44px 36px',
            boxShadow: '0 25px 60px rgba(244,63,94,0.2)',
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: 1.6 }}>
            Revenue Bleed Today
          </div>
          <div style={{ fontSize: 112, fontWeight: 900, fontFamily: 'monospace', color: C.rose, margin: '10px 0 28px', letterSpacing: -3 }}>
            -${lostDollars.toLocaleString()}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { anim: pill1, label: 'Checkout Abandoned • Serum Trio', val: '-$89' },
              { anim: pill2, label: 'Card Auth Timed Out • Hoodie Drop', val: '-$124' },
              { anim: pill3, label: 'Mobile Tab Closed • Starter Kit', val: '-$65' },
            ].map((p) => (
              <div
                key={p.label}
                style={{
                  opacity: p.anim,
                  transform: `translateY(${(1 - p.anim) * 18}px)`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: '#1e293b',
                  borderRadius: 18,
                  padding: '18px 24px',
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                <span>{p.label}</span>
                <span style={{ color: '#fda4af', fontFamily: 'monospace' }}>{p.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LeakScene2: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const phoneEnter = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const bannerDrop = spring({ frame: frame - 68, fps, config: { damping: 12 } });
  const recoveredPop = spring({ frame: frame - 175, fps, config: { damping: 11 } });
  const fadeOut = interpolate(frame, [235, 255], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 54px 80px', opacity: fadeOut }}>
      <div
        style={{
          position: 'absolute',
          top: 320,
          width: 780,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(2,6,23,0) 70%)',
          filter: 'blur(40px)',
        }}
      />
      <div style={{ width: '100%', textAlign: 'center', marginBottom: 30 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: C.brandLight, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>
          30 Minutes Later • Still Unpaid
        </div>
        <h2 style={{ fontSize: 58, fontWeight: 900, margin: 0, lineHeight: 1.08, letterSpacing: -1.5 }}>
          CartPing Pings Their Lock Screen.
        </h2>
      </div>

      {/* Realistic iPhone Lock Screen */}
      <div
        style={{
          width: 760,
          backgroundColor: '#0f172a',
          borderRadius: 56,
          padding: 18,
          border: '4px solid #334155',
          boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
          opacity: phoneEnter,
          transform: `translateY(${(1 - phoneEnter) * 40}px)`,
        }}
      >
        <div
          style={{
            borderRadius: 42,
            background: 'linear-gradient(180deg, #064e3b 0%, #020617 75%)',
            padding: '44px 28px 52px',
            minHeight: 740,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 22, color: '#a7f3d0', fontWeight: 600 }}>Wednesday, 2:32 PM</div>
            <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -3, color: '#ffffff', lineHeight: 1.05, marginTop: 6 }}>
              14:32
            </div>
          </div>

          {/* WhatsApp Lockscreen Notification Banner */}
          <div
            style={{
              opacity: bannerDrop,
              transform: `translateY(${(1 - bannerDrop) * -36}px) scale(${0.92 + 0.08 * bannerDrop})`,
              backgroundColor: 'rgba(15,23,42,0.92)',
              border: '2px solid rgba(52,211,153,0.5)',
              borderRadius: 28,
              padding: '26px 26px',
              boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: '#10b981', color: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18 }}>
                  W
                </div>
                <span style={{ fontSize: 22, fontWeight: 800, color: '#ffffff' }}>WhatsApp • Aura Skin</span>
              </div>
              <span style={{ fontSize: 18, color: C.muted }}>now</span>
            </div>
            <div style={{ fontSize: 25, lineHeight: 1.4, color: '#e2e8f0' }}>
              Hey <strong>Alex</strong>! We saved your <strong>Serum Trio ($89)</strong> — tap here to finish in 10 seconds →{' '}
              <span style={{ color: C.brandLight, textDecoration: 'underline' }}>pay.store/r/92</span>
            </div>
          </div>

          {/* Recovered Confirmation Pill */}
          <div
            style={{
              opacity: recoveredPop,
              transform: `scale(${0.86 + 0.14 * recoveredPop})`,
              backgroundColor: '#022c22',
              border: `2px solid ${C.brand}`,
              borderRadius: 24,
              padding: '24px 28px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              boxShadow: '0 18px 40px rgba(16,185,129,0.28)',
            }}
          >
            <div>
              <div style={{ fontSize: 18, fontFamily: 'monospace', color: C.brandLight, fontWeight: 800 }}>
                1-TAP CHECKOUT COMPLETED
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>Recovered From Dead Cart</div>
            </div>
            <div style={{ fontSize: 42, fontWeight: 900, fontFamily: 'monospace', color: C.brandLight }}>+$89 ✓</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LeakScene3: React.FC<{ fps: number; ctaUrl: string }> = ({ fps, ctaUrl }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 13 } });
  const meter = interpolate(frame, [15, 75], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: '140px 56px 90px' }}>
      <div style={{ width: '100%', textAlign: 'center', opacity: enter, transform: `translateY(${(1 - enter) * 30}px)` }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: C.brandLight, letterSpacing: 1.8, textTransform: 'uppercase', marginBottom: 18 }}>
          Zero Risk Pricing
        </div>
        <h2 style={{ fontSize: 74, fontWeight: 900, lineHeight: 1.06, margin: '0 0 36px', letterSpacing: -2 }}>
          Pay <span style={{ color: C.brandLight }}>$0</span> Until You Recover{' '}
          <span style={{ color: C.brandLight }}>$100</span>.
        </h2>

        {/* Meter */}
        <div
          style={{
            backgroundColor: C.card,
            border: `2px solid ${C.border}`,
            borderRadius: 28,
            padding: '32px 34px',
            marginBottom: 44,
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 800, marginBottom: 14 }}>
            <span>Your First $100 Recovered</span>
            <span style={{ color: C.brandLight, fontFamily: 'monospace' }}>${Math.round(meter)} / $100 (Free)</span>
          </div>
          <div style={{ height: 24, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${meter}%`, background: 'linear-gradient(90deg, #10b981, #34d399)', borderRadius: 999 }} />
          </div>
        </div>

        <AnimatedLogoBadge ctaUrl={ctaUrl} />
      </div>
    </AbsoluteFill>
  );
};
