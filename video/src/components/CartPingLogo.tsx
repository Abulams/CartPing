import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const CartPingMark: React.FC<{
  size?: number;
  animatePing?: boolean;
}> = ({ size = 48, animatePing = true }) => {
  const frame = useCurrentFrame();
  const pingScale = animatePing ? 1 + Math.sin(frame * 0.18) * 0.12 : 1;
  const arcOpacity = animatePing ? interpolate(Math.sin(frame * 0.18), [-1, 1], [0.55, 1]) : 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="cp-remotion-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#cp-remotion-bg)" />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        stroke="#a7f3d0"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      {/* Chat tail accent */}
      <path d="M16 48.5L13.5 53.5L19.5 50.5" fill="#020617" />
      {/* Bold geometric cart */}
      <path
        d="M13 20H19.5L24.2 38.5C24.7 40.3 26.3 41.5 28.2 41.5H44.5C46.3 41.5 47.9 40.3 48.4 38.6L51.5 27H22"
        stroke="#020617"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="27.5" cy="48.5" r="3.4" fill="#020617" />
      <circle cx="44.5" cy="48.5" r="3.4" fill="#020617" />
      {/* Animated ping signal */}
      <path
        d="M40.5 13.5C45.8 13.5 50.5 18.2 50.5 23.5"
        stroke="#ecfdf5"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={arcOpacity}
      />
      <g transform={`translate(43.5, 20.5) scale(${pingScale}) translate(-43.5, -20.5)`}>
        <circle cx="43.5" cy="20.5" r="4.2" fill="#ffffff" stroke="#020617" strokeWidth="2" />
      </g>
    </svg>
  );
};

export const CartPingBrandLockup: React.FC<{
  size?: number;
  fontSize?: number;
  animatePing?: boolean;
}> = ({ size = 48, fontSize = 30, animatePing = true }) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(size * 0.28) }}>
      <CartPingMark size={size} animatePing={animatePing} />
      <span
        style={{
          fontSize,
          fontWeight: 900,
          letterSpacing: -0.8,
          color: '#f8fafc',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
      >
        Cart<span style={{ color: '#34d399' }}>Ping</span>
      </span>
    </div>
  );
};

/**
 * 1024x1024 Social Profile / Brand Avatar Still
 */
export const CartPingLogoStill: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#020617',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(2,6,23,0) 70%)',
        }}
      />
      <CartPingMark size={640} animatePing={false} />
    </AbsoluteFill>
  );
};

/**
 * Crisp animated Brand Logo Sting for video outros (or intros)
 */
export const AnimatedLogoBadge: React.FC<{ ctaUrl?: string }> = ({ ctaUrl = 'cartping.primeedge.app' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13 } });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        opacity: enter,
        transform: `scale(${0.86 + 0.14 * enter})`,
      }}
    >
      <CartPingBrandLockup size={64} fontSize={44} />
      <div
        style={{
          fontSize: 22,
          fontWeight: 700,
          color: '#94a3b8',
          letterSpacing: 0.4,
        }}
      >
        {ctaUrl}
      </div>
    </div>
  );
};
