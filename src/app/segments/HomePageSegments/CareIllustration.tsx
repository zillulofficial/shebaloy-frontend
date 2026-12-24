/** The house of care on a quiet hill, with a heart for its chimney smoke. Decoration only. */
export function CareIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 400" className={className} aria-hidden>
      <circle cx="270" cy="190" r="185" className="fill-white/8" />
      <circle cx="400" cy="92" r="30" className="fill-warning/90" />
      <path d="M20 340c70-70 150-86 230-60s160 14 250-26v106a24 24 0 0 1-24 24H44a24 24 0 0 1-24-24Z" className="fill-teal/45" />
      <path d="M20 366c90-44 190-46 280-22s150 12 200-10v26a24 24 0 0 1-24 24H44a24 24 0 0 1-24-18Z" className="fill-mint/70" />
      <rect x="318" y="104" width="24" height="60" rx="5" className="fill-mint" />
      <path d="M330 88c-17-12-28-23-28-37a15 15 0 0 1 28-8 15 15 0 0 1 28 8c0 14-11 25-28 37Z" className="fill-white" />
      <path d="M260 86 392 192v136a18 18 0 0 1-18 18H146a18 18 0 0 1-18-18V192Z" className="fill-white" />
      <path d="M110 206 260 84l150 122" fill="none" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" className="stroke-mint" />
      <path d="M244 176h32v28h28v32h-28v28h-32v-28h-28v-32h28Z" className="fill-primary" />
      <path d="M232 346v-42a28 28 0 0 1 56 0v42Z" className="fill-deep" />
      <rect x="156" y="256" width="42" height="42" rx="8" className="fill-mint/60" />
      <rect x="322" y="256" width="42" height="42" rx="8" className="fill-mint/60" />
      <g className="fill-success">
        <circle cx="84" cy="280" r="34" />
        <circle cx="440" cy="268" r="28" />
        <circle cx="468" cy="292" r="22" />
      </g>
      <g strokeWidth="7" strokeLinecap="round" className="stroke-deep">
        <path d="M84 284v62M448 278v60" />
      </g>
    </svg>
  );
}
