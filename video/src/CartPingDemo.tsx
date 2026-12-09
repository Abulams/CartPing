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

export interface CartPingDemoProps {
  storeName: string;
  buyerName: string;
  productName: string;
  priceFormatted: string;
  platform: string;
  isPersonalized: boolean;
  ctaUrl: string;
}

const COLORS = {
  bg: '#020617',       // slate-950
  card: '#0f172a',     // slate-900
  border: '#1e293b',   // slate-800
  brand: '#10b981',    // emerald-500
  brandLight: '#34d399',
  rose: '#f43f5e',
  amber: '#f59e0b',
  text: '#f8fafc',
  muted: '#94a3b8',
  waHeader: '#075e54',
  waBg: '#efeae2',
};

export const CartPingDemo: React.FC<CartPingDemoProps> = ({
  storeName,
  buyerName,
  productName,
  priceFormatted,
  platform,
  isPersonalized,
  ctaUrl,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isWide = width > height;

  // Progress bar across 34s (1020 frames)
  const progressPct = interpolate(frame, [0, 1020], [0, 100], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        color: COLORS.text,
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Ambient Emerald Glow */}
      <div
        style={{
          position: 'absolute',
          top: -220,
          left: '50%',
          transform: 'translateX(-50%)',
          width: isWide ? 1100 : 850,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(2,6,23,0) 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Top Brand Bar */}
      <div
        style={{
          position: 'absolute',
          top: isWide ? 36 : 56,
          left: isWide ? 64 : 56,
          right: isWide ? 64 : 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #34d399, #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: 22,
              color: '#020617',
            }}
          >
            C
          </div>
          <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>
            Cart<span style={{ color: COLORS.brandLight }}>Ping</span>
          </span>
        </div>

        <div
          style={{
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(16,185,129,0.14)',
            border: '1px solid rgba(16,185,129,0.4)',
            color: COLORS.brandLight,
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          {isPersonalized ? `Prepared for ${storeName}` : '60-Second WhatsApp Recovery'}
        </div>
      </div>

      {/* SCENE 1: 0s - 9.5s (Frames 0 - 285) — THE PAIN HOOK */}
      <Sequence from={0} durationInFrames={285}>
        <Sequence from={4}>
          <Audio src={staticFile('audio/vo-scene1.mp3')} volume={1} />
        </Sequence>
        <SceneHook
          fps={fps}
          isWide={isWide}
          storeName={storeName}
          isPersonalized={isPersonalized}
        />
      </Sequence>

      {/* SCENE 2: 9.5s - 23.33s (Frames 285 - 700) — LIVE WHATSAPP PROOF */}
      <Sequence from={285} durationInFrames={415}>
        <Sequence from={10}>
          <Audio src={staticFile('audio/vo-scene2.mp3')} volume={1} />
        </Sequence>
        <SceneProof
          fps={fps}
          isWide={isWide}
          storeName={storeName}
          buyerName={buyerName}
          productName={productName}
          priceFormatted={priceFormatted}
          platform={platform}
          ctaUrl={ctaUrl}
        />
      </Sequence>

      {/* SCENE 3: 23.33s - 34s (Frames 700 - 1020) — ZERO-RISK OFFER & CTA */}
      <Sequence from={700} durationInFrames={320}>
        <Sequence from={8}>
          <Audio src={staticFile('audio/vo-scene3.mp3')} volume={1} />
        </Sequence>
        <SceneOffer
          fps={fps}
          isWide={isWide}
          storeName={storeName}
          isPersonalized={isPersonalized}
          ctaUrl={ctaUrl}
        />
      </Sequence>

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 8,
          width: `${progressPct}%`,
          background: 'linear-gradient(90deg, #10b981, #34d399)',
        }}
      />
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────────────────────────────────────────
// SCENE 1: THE HOOK (0 - 10s)
// ───────────────────────────────────────────────────────────────────────────
const SceneHook: React.FC<{
  fps: number;
  isWide: boolean;
  storeName: string;
  isPersonalized: boolean;
}> = ({ fps, isWide, storeName, isPersonalized }) => {
  const frame = useCurrentFrame();

  const titleEnter = spring({ frame, fps, config: { damping: 14 } });
  const emailBar = interpolate(frame, [40, 85], [0, 2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const waBar = interpolate(frame, [75, 130], [0, 94], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeOut = interpolate(frame, [260, 285], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isWide ? '110px 110px 70px' : '150px 64px 90px',
        opacity: fadeOut,
      }}
    >
      <div style={{ maxWidth: isWide ? 1200 : 940, width: '100%', textAlign: 'center' }}>
        <div
          style={{
            transform: `translateY(${(1 - titleEnter) * 40}px)`,
            opacity: titleEnter,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              fontSize: isWide ? 24 : 26,
              fontWeight: 700,
              color: COLORS.rose,
              textTransform: 'uppercase',
              letterSpacing: 2,
              marginBottom: 18,
            }}
          >
            {isPersonalized ? `${storeName} — Checkout Leak Alert` : 'The E-Commerce Checkout Leak'}
          </div>
          <h1
            style={{
              fontSize: isWide ? 74 : 76,
              fontWeight: 900,
              lineHeight: 1.06,
              margin: '0 0 24px',
              letterSpacing: -2,
            }}
          >
            70% of Checkouts Fail.
            <br />
            <span style={{ color: COLORS.brandLight }}>98% of Emails Go Unopened.</span>
          </h1>
        </div>

        {/* Comparison Bars */}
        <div
          style={{
            marginTop: 48,
            backgroundColor: COLORS.card,
            border: `2px solid ${COLORS.border}`,
            borderRadius: 32,
            padding: isWide ? '40px 48px' : '44px 40px',
            display: 'flex',
            flexDirection: 'column',
            gap: 34,
            textAlign: 'left',
          }}
        >
          {/* Email Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 26, fontWeight: 700 }}>
              <span style={{ color: COLORS.muted }}>Traditional Email Recovery (Spam / Promotions)</span>
              <span style={{ color: COLORS.rose, fontFamily: 'monospace' }}>98% Unopened ({Math.round(emailBar)}% Open)</span>
            </div>
            <div style={{ height: 28, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${emailBar}%`, backgroundColor: COLORS.rose, borderRadius: 999 }} />
            </div>
          </div>

          {/* WhatsApp Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 26, fontWeight: 700 }}>
              <span style={{ color: COLORS.text }}>CartPing WhatsApp Autopilot</span>
              <span style={{ color: COLORS.brandLight, fontFamily: 'monospace' }}>{Math.round(waBar)}% Open</span>
            </div>
            <div style={{ height: 28, borderRadius: 999, backgroundColor: '#1e293b', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${waBar}%`,
                  background: 'linear-gradient(90deg, #10b981, #34d399)',
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────────────────────────────────────────
// SCENE 2: LIVE AUTOMATED PROOF (10 - 30s)
// ───────────────────────────────────────────────────────────────────────────
const SceneProof: React.FC<{
  fps: number;
  isWide: boolean;
  storeName: string;
  buyerName: string;
  productName: string;
  priceFormatted: string;
  platform: string;
  ctaUrl: string;
}> = ({ fps, isWide, storeName, buyerName, productName, priceFormatted, platform, ctaUrl }) => {
  const frame = useCurrentFrame(); // 0..415 local

  const step1 = spring({ frame: frame - 8, fps, config: { damping: 14 } });
  const step2 = spring({ frame: frame - 65, fps, config: { damping: 14 } });
  const phoneEnter = spring({ frame: frame - 115, fps, config: { damping: 15 } });
  const msgEnter = spring({ frame: frame - 155, fps, config: { damping: 14 } });
  const recoveredEnter = spring({ frame: frame - 285, fps, config: { damping: 12 } });
  const fadeOut = interpolate(frame, [390, 415], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        padding: isWide ? '120px 80px 60px' : '140px 52px 70px',
        display: 'flex',
        flexDirection: isWide ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isWide ? 60 : 38,
        opacity: fadeOut,
      }}
    >
      {/* Left/Top: Pipeline Steps */}
      <div
        style={{
          width: isWide ? '46%' : '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.brandLight, textTransform: 'uppercase', letterSpacing: 1.5 }}>
          How It Works Automatically
        </div>
        <h2 style={{ fontSize: isWide ? 46 : 48, fontWeight: 900, margin: '0 0 8px', lineHeight: 1.1 }}>
          Dropped Cart → WhatsApp Sale
        </h2>

        {/* Card 1: Webhook Fired */}
        <div
          style={{
            opacity: step1,
            transform: `translateX(${(1 - step1) * -30}px)`,
            backgroundColor: COLORS.card,
            border: `2px solid ${frame > 10 && frame < 110 ? COLORS.rose : COLORS.border}`,
            borderRadius: 22,
            padding: '20px 24px',
          }}
        >
          <div style={{ fontSize: 16, fontFamily: 'monospace', color: COLORS.rose, fontWeight: 700 }}>
            01 • {platform.toUpperCase()} WEBHOOK CAUGHT
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>
            {buyerName} abandoned {productName} ({priceFormatted})
          </div>
        </div>

        {/* Card 2: Smart Delay */}
        <div
          style={{
            opacity: step2,
            transform: `translateX(${(1 - step2) * -30}px)`,
            backgroundColor: COLORS.card,
            border: `2px solid ${frame >= 110 && frame < 230 ? COLORS.amber : COLORS.border}`,
            borderRadius: 22,
            padding: '20px 24px',
          }}
        >
          <div style={{ fontSize: 16, fontFamily: 'monospace', color: COLORS.amber, fontWeight: 700 }}>
            02 • SMART DELAY & STATE GUARD
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>
            Waits 30m → Verifies still unpaid → Checks STOP opt-outs
          </div>
        </div>

        {/* Card 3: Recovered */}
        <div
          style={{
            opacity: recoveredEnter,
            transform: `scale(${0.92 + 0.08 * recoveredEnter})`,
            backgroundColor: '#022c22',
            border: `2px solid ${COLORS.brand}`,
            borderRadius: 22,
            padding: '22px 24px',
            boxShadow: '0 18px 40px rgba(16,185,129,0.25)',
          }}
        >
          <div style={{ fontSize: 16, fontFamily: 'monospace', color: COLORS.brandLight, fontWeight: 800 }}>
            03 • PAYMENT RECOVERED ON AUTOPILOT
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: COLORS.brandLight, marginTop: 6 }}>
            +{priceFormatted} Confirmed ✓
          </div>
        </div>
      </div>

      {/* Right/Bottom: Realistic WhatsApp Phone */}
      <div
        style={{
          width: isWide ? 470 : 620,
          opacity: phoneEnter,
          transform: `translateY(${(1 - phoneEnter) * 60}px)`,
          backgroundColor: '#0f172a',
          borderRadius: 48,
          padding: 14,
          border: '4px solid #334155',
          boxShadow: '0 30px 70px rgba(0,0,0,0.65)',
        }}
      >
        <div
          style={{
            borderRadius: 36,
            overflow: 'hidden',
            backgroundColor: COLORS.waBg,
            color: '#0f172a',
          }}
        >
          {/* WA Header */}
          <div
            style={{
              backgroundColor: COLORS.waHeader,
              color: '#ffffff',
              padding: '18px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                backgroundColor: '#d1fae5',
                color: '#064e3b',
                fontWeight: 800,
                fontSize: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {storeName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 20 }}>{storeName}</div>
              <div style={{ fontSize: 14, color: '#a7f3d0' }}>WhatsApp • Automated Recovery</div>
            </div>
          </div>

          {/* Chat Body */}
          <div
            style={{
              padding: '24px 20px 30px',
              minHeight: isWide ? 470 : 520,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div
              style={{
                alignSelf: 'center',
                backgroundColor: 'rgba(255,255,255,0.9)',
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                color: '#475569',
              }}
            >
              Today • Automated via CartPing
            </div>

            {/* Incoming Bubble */}
            <div
              style={{
                opacity: msgEnter,
                transform: `scale(${0.92 + 0.08 * msgEnter})`,
                backgroundColor: '#ffffff',
                borderRadius: '20px 20px 20px 4px',
                padding: '20px 22px',
                boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                fontSize: isWide ? 20 : 23,
                lineHeight: 1.45,
                maxWidth: '94%',
              }}
            >
              <div>
                Hey <strong>{buyerName}</strong>! 👋 Noticed your order for{' '}
                <strong>
                  {productName} ({priceFormatted})
                </strong>{' '}
                at <strong>{storeName}</strong> didn’t go through.
              </div>
              <div style={{ marginTop: 12 }}>
                We’ve held your item — tap below to finish in 10 seconds:
              </div>
              <div style={{ marginTop: 8, color: '#027eb5', textDecoration: 'underline', fontWeight: 600 }}>
                https://pay.store/recover/8841
              </div>
              <div style={{ marginTop: 12, fontSize: 14, color: '#64748b', fontStyle: 'italic' }}>
                Reply STOP to opt out • Automated via {ctaUrl}
              </div>
            </div>

            {/* Customer Tap & Paid Confirmation */}
            {frame > 275 && (
              <div
                style={{
                  opacity: recoveredEnter,
                  alignSelf: 'flex-end',
                  backgroundColor: '#d9fdd3',
                  borderRadius: '18px 18px 4px 18px',
                  padding: '14px 18px',
                  fontSize: isWide ? 18 : 20,
                  fontWeight: 600,
                  boxShadow: '0 3px 10px rgba(0,0,0,0.06)',
                }}
              >
                Paid via link! Thanks 🙌 ✓✓
              </div>
            )}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────────────────────────────────────────────────────────
// SCENE 3: ZERO-RISK OFFER & CTA (30 - 45s)
// ───────────────────────────────────────────────────────────────────────────
const SceneOffer: React.FC<{
  fps: number;
  isWide: boolean;
  storeName: string;
  isPersonalized: boolean;
  ctaUrl: string;
}> = ({ fps, isWide, storeName, isPersonalized, ctaUrl }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const pulse = 1 + Math.sin(frame * 0.14) * 0.025;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isWide ? '110px 100px 60px' : '150px 60px 80px',
      }}
    >
      <div
        style={{
          maxWidth: 960,
          width: '100%',
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 40}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '10px 24px',
            borderRadius: 999,
            backgroundColor: 'rgba(16,185,129,0.16)',
            border: '1px solid rgba(16,185,129,0.5)',
            color: COLORS.brandLight,
            fontSize: 22,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: 1.5,
            marginBottom: 26,
          }}
        >
          Pay-After-Profit Launch Offer
        </div>

        <h2
          style={{
            fontSize: isWide ? 72 : 76,
            fontWeight: 900,
            lineHeight: 1.08,
            margin: '0 0 28px',
            letterSpacing: -2,
          }}
        >
          Pay <span style={{ color: COLORS.brandLight }}>$0</span> Until CartPing
          <br />
          Recovers Your First <span style={{ color: COLORS.brandLight }}>$100</span>.
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isWide ? '1fr 1fr 1fr' : '1fr',
            gap: 18,
            margin: '36px 0 46px',
          }}
        >
          {[
            '60-Second WhatsApp QR Link',
            'Zero Meta API Approvals',
            'Shopify • Stripe • WooCommerce',
          ].map((item) => (
            <div
              key={item}
              style={{
                backgroundColor: COLORS.card,
                border: `2px solid ${COLORS.border}`,
                borderRadius: 20,
                padding: '22px 20px',
                fontSize: 23,
                fontWeight: 700,
              }}
            >
              ✓ {item}
            </div>
          ))}
        </div>

        {/* Pulsing CTA Button */}
        <div
          style={{
            display: 'inline-block',
            transform: `scale(${pulse})`,
            background: 'linear-gradient(135deg, #10b981, #34d399)',
            color: '#020617',
            padding: '26px 48px',
            borderRadius: 24,
            fontSize: isWide ? 34 : 36,
            fontWeight: 900,
            boxShadow: '0 20px 50px rgba(16,185,129,0.35)',
          }}
        >
          {isPersonalized
            ? `Test Free for ${storeName} → ${ctaUrl}`
            : `Start Free → ${ctaUrl}`}
        </div>
      </div>
    </AbsoluteFill>
  );
};
