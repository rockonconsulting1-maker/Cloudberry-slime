import React from 'react';
import { FRUIT_CHARMS, STANDARD_JAR_LABEL } from '../data/slimeOptions';
import { SelectedCharmScoop, SlimeColorOption } from '../types';

interface SlimeJarPreviewProps {
  color: SlimeColorOption | null;
  charms: SelectedCharmScoop[];
  slimeIndex: number;
}

export const SlimeJarPreview: React.FC<SlimeJarPreviewProps> = ({
  color,
  charms,
  slimeIndex,
}) => {
  const fillHex = color?.hex ?? '#EFE6D8';
  const shadowHex = color?.shadowHex ?? '#DDD0BC';
  const colorLabel = color ? `${color.name} Fluffy` : 'Choose a colour';

  // Expand selected scoops into up to 6 visual charm dots inside the jar top
  const charmVisuals = charms.flatMap((c) => {
    const meta = FRUIT_CHARMS.find((f) => f.id === c.charmId);
    const accent = meta?.accentHex ?? '#C95854';
    return Array.from({ length: c.scoops }, (_, idx) => ({
      key: `${c.charmId}_${idx}`,
      accent,
      name: c.name,
    }));
  });

  const visualPositions = [
    [92, 114],
    [136, 110],
    [182, 116],
    [114, 124],
    [160, 122],
    [82, 126],
  ];

  const gradId = `slimeBodyGrad_${slimeIndex}`;
  const lidId = `woodLidGrad_${slimeIndex}`;
  const shineId = `glassShine_${slimeIndex}`;
  const clipId = `jarInsideClip_${slimeIndex}`;

  return (
    <div className="rounded-3xl bg-[#EFE6D8] border border-[#E8DCC8] p-5 flex flex-col items-center justify-center">
      <div className="w-full max-w-[240px] aspect-square flex items-center justify-center">
        <svg
          viewBox="0 0 280 280"
          role="img"
          aria-label={`Live preview of Slime #${slimeIndex}: ${colorLabel}, ${STANDARD_JAR_LABEL}`}
          className="w-full h-full drop-shadow-sm"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={fillHex} />
              <stop offset="100%" stopColor={shadowHex} />
            </linearGradient>
            <linearGradient id={lidId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C9A882" />
              <stop offset="45%" stopColor="#DFC3A0" />
              <stop offset="100%" stopColor="#B8936C" />
            </linearGradient>
            <linearGradient id={shineId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="25%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <clipPath id={clipId}>
              <rect x="64" y="84" width="152" height="162" rx="20" />
            </clipPath>
          </defs>

          <ellipse cx="140" cy="256" rx="84" ry="11" fill="#4A3F33" fillOpacity="0.11" />

          <rect
            x="58"
            y="78"
            width="164"
            height="174"
            rx="24"
            fill="#FBF7F0"
            fillOpacity="0.6"
            stroke="#D6C6B2"
            strokeWidth="2"
          />

          <g clipPath={`url(#${clipId})`}>
            <rect x="64" y="102" width="152" height="148" fill={`url(#${gradId})`} />
            <path
              d="M64,108 Q86,88 112,104 T162,98 T216,106 L216,136 L64,136 Z"
              fill={fillHex}
            />
            <path
              d="M64,126 Q98,114 134,128 T216,122"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.3"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M72,158 Q115,146 156,160 T212,152"
              fill="none"
              stroke={shadowHex}
              strokeOpacity="0.35"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Fruit clay charm slices resting on top */}
            {charmVisuals.slice(0, 6).map((charm, idx) => {
              const [cx, cy] = visualPositions[idx];
              return (
                <g key={charm.key} transform={`translate(${cx}, ${cy})`}>
                  <circle cx="0" cy="0" r="8" fill={charm.accent} stroke="#FBF7F0" strokeWidth="1.4" />
                  <circle cx="0" cy="0" r="4.5" fill="#FBF7F0" fillOpacity="0.35" />
                </g>
              );
            })}
          </g>

          {/* Studio jar label */}
          <g>
            <rect
              x="90"
              y="148"
              width="100"
              height="68"
              rx="8"
              fill="#FBF7F0"
              stroke="#DFD2BF"
              strokeWidth="1"
            />
            <text
              x="140"
              y="168"
              textAnchor="middle"
              fill="#6B5B4A"
              fontSize="7.5"
              letterSpacing="1.2"
              fontFamily="DM Sans, sans-serif"
            >
              CLOUDBERRY
            </text>
            <text
              x="140"
              y="186"
              textAnchor="middle"
              fill="#4A3F33"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="Fraunces, Georgia, serif"
            >
              {colorLabel}
            </text>
            <text
              x="140"
              y="202"
              textAnchor="middle"
              fill="#6B5B4A"
              fontSize="7.5"
              fontFamily="DM Sans, sans-serif"
            >
              {STANDARD_JAR_LABEL}
            </text>
          </g>

          <rect
            x="64"
            y="84"
            width="52"
            height="162"
            rx="16"
            fill={`url(#${shineId})`}
          />

          <rect
            x="53"
            y="50"
            width="174"
            height="30"
            rx="9"
            fill={`url(#${lidId})`}
            stroke="#A8825C"
            strokeWidth="1.2"
          />
          <line
            x1="64"
            y1="62"
            x2="216"
            y2="62"
            stroke="#9C7550"
            strokeOpacity="0.25"
            strokeWidth="1"
          />
          <rect
            x="62"
            y="78"
            width="156"
            height="5"
            rx="2"
            fill="#E5D7C4"
            opacity="0.7"
          />
        </svg>
      </div>

      <p className="text-xs text-[#6B5B4A] mt-1 text-center">
        Slime #{slimeIndex} · {colorLabel} · {STANDARD_JAR_LABEL}
      </p>
    </div>
  );
};
