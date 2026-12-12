import React from 'react';

interface BulbSpec {
  cx: number;
  cy: number;
  color: string;
  glow: string;
  animClass: string;
  delay: string;
}

const BULBS: BulbSpec[] = [
  { cx: 45, cy: 14, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-a', delay: '0s' },
  { cx: 115, cy: 17, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-b', delay: '0.7s' },
  { cx: 185, cy: 14, color: '#D8A64E', glow: 'rgba(216,166,78,0.50)', animClass: 'bulb-twinkle-c', delay: '1.3s' },
  { cx: 255, cy: 15, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-b', delay: '0.4s' },
  { cx: 325, cy: 17, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-a', delay: '1.8s' },
  { cx: 395, cy: 14, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-c', delay: '0.9s' },
  { cx: 465, cy: 16, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-a', delay: '2.1s' },
  { cx: 535, cy: 17, color: '#D8A64E', glow: 'rgba(216,166,78,0.50)', animClass: 'bulb-twinkle-b', delay: '0.2s' },
  { cx: 605, cy: 14, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-c', delay: '1.5s' },
  { cx: 675, cy: 16, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-a', delay: '0.6s' },
  { cx: 745, cy: 17, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-b', delay: '2.4s' },
  { cx: 815, cy: 14, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-c', delay: '1.1s' },
  { cx: 885, cy: 16, color: '#D8A64E', glow: 'rgba(216,166,78,0.50)', animClass: 'bulb-twinkle-a', delay: '0.3s' },
  { cx: 955, cy: 17, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-b', delay: '1.9s' },
  { cx: 1025, cy: 14, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-c', delay: '0.8s' },
  { cx: 1095, cy: 16, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-a', delay: '2.2s' },
  { cx: 1165, cy: 17, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-b', delay: '0.5s' },
  { cx: 1235, cy: 14, color: '#D8A64E', glow: 'rgba(216,166,78,0.50)', animClass: 'bulb-twinkle-c', delay: '1.6s' },
  { cx: 1305, cy: 16, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-a', delay: '1.0s' },
  { cx: 1375, cy: 17, color: '#4E7555', glow: 'rgba(78,117,85,0.45)', animClass: 'bulb-twinkle-b', delay: '2.0s' },
  { cx: 1420, cy: 13, color: '#B34B47', glow: 'rgba(179,75,71,0.45)', animClass: 'bulb-twinkle-c', delay: '0.4s' },
];

export const ChristmasLights: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-6 z-50 pointer-events-none select-none bg-[#F7F1E6]/90 backdrop-blur-[2px] overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 24"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        {/* Gently scalloped dark sage-taupe wire */}
        <path
          d="M0,4 Q90,17 180,5 T360,5 T540,5 T720,5 T900,5 T1080,5 T1260,5 T1440,5"
          fill="none"
          stroke="#6B5B4A"
          strokeOpacity="0.48"
          strokeWidth="1.25"
        />
      </svg>

      {/* Evenly positioned calm bulbs rendered cleanly without horizontal distortion */}
      <div className="absolute inset-0 flex items-start justify-around px-2">
        {BULBS.map((bulb, idx) => (
          <div
            key={idx}
            className={`${idx % 2 === 1 ? 'hidden sm:flex' : 'flex'} flex-col items-center`}
            style={{
              marginTop: `${(bulb.cy - 9)}px`,
            }}
          >
            {/* Tiny brass/taupe socket */}
            <span className="w-1.5 h-1 rounded-t-[1px] bg-[#6B5B4A]/70 block" />
            {/* Softly glowing glass bulb */}
            <span
              className={`w-2 h-2.5 rounded-full block ${bulb.animClass}`}
              style={{
                backgroundColor: bulb.color,
                animationDelay: bulb.delay,
                boxShadow: `0 0 7px 1.5px ${bulb.glow}`,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
