import { cn } from "@/lib/utils";

/** The house of care at sunrise: the sun rises, the windows light up, and the care line runs to the front door. */
export function HeroScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 860" preserveAspectRatio="xMaxYMax slice" className={cn("absolute inset-x-0 bottom-0 -z-10 w-full", className)} aria-hidden>
      <defs>
        <linearGradient id="dawn-sky" x2="0" y2="1">
          <stop stopColor="#062e35" />
          <stop offset=".42" stopColor="#0b5560" />
          <stop offset=".7" stopColor="#2b9a9c" />
          <stop offset=".88" stopColor="#ffc6a8" />
        </linearGradient>
        <radialGradient id="dawn-glow">
          <stop stopColor="#ffe2b8" stopOpacity=".95" />
          <stop offset=".35" stopColor="#ffb48d" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffb48d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dawn-wall" x2="1" y2="0">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#d9efec" />
        </linearGradient>
      </defs>
      <rect width="1440" height="860" fill="url(#dawn-sky)" />
      <g className="scene-sun">
        <circle cx="860" cy="590" r="330" fill="url(#dawn-glow)" />
        <circle cx="860" cy="590" r="62" fill="#fff1d6" />
      </g>
      <g fill="#fff">
        <path className="ambient scene-cloud" opacity=".22" d="M800 360a26 26 0 0 1 50-10 34 34 0 0 1 62 8 22 22 0 0 1 4 44H806a21 21 0 0 1-6-42Z" />
        <path className="ambient scene-cloud [--drift:-160px] [--drift-time:90s]" opacity=".16" d="M1190 330a30 30 0 0 1 58-12 38 38 0 0 1 70 10 24 24 0 0 1 4 48H1196a23 23 0 0 1-6-46Z" />
      </g>
      <path d="M0 640C200 560 380 560 600 620s420 40 840-60v300H0Z" fill="#1f8587" />
      <path d="M0 720c260-90 520-70 760-20s460 20 680-50v210H0Z" fill="#0f6e78" />
      <g transform="translate(1010 452)">
        <path d="M150 0 310 128v160H-10V128Z" fill="url(#dawn-wall)" />
        <path d="M-36 146 150-6l186 152" fill="none" stroke="#5cc8b8" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M134 88h32v28h28v32h-28v28h-32v-28h-28v-32h28Z" fill="#0f6e78" />
        <g className="scene-lamp" fill="#ffc977">
          <rect x="20" y="190" width="52" height="52" rx="10" />
          <rect x="228" y="190" width="52" height="52" rx="10" />
          <path d="M116 288v-54a34 34 0 0 1 68 0v54Z" />
        </g>
        <path d="M46 190v52M20 216h52M254 190v52M228 216h52" stroke="#d9efec" strokeWidth="5" />
      </g>
      <g fill="#0b5560">
        <circle cx="950" cy="672" r="44" />
        <circle cx="985" cy="694" r="32" />
        <circle cx="1380" cy="664" r="50" />
        <path d="M945 672h9v80h-9zM1376 664h9v80h-9z" />
      </g>
      <path d="M0 790c300-70 640-50 900-40s400-30 540-34v144H0Z" fill="#062e35" />
      <path className="draw stroke-coral [--draw-time:1600ms] [--draw-wait:700ms]" pathLength={1} d="M0 762h470l22-14 16 14h26l20-74 30 122 22-62 14 14h210c140 0 200-6 330-22" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
