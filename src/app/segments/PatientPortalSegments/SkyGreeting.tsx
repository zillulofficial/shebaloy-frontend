import { cn } from "@/lib/utils";

const SKIES = {
  morning: { sky: "from-deep via-[#1b7c80] via-65% max-sm:via-85% to-[#ffc6a8] text-white", light: "#fff1d6", hills: ["#1f8587", "#0f6e78"], y: 96 },
  afternoon: { sky: "from-[#bfe0f7] to-[#e4f2fb] text-ink", light: "#ffd98a", hills: ["#9fd3c4", "#5fb5a4"], y: 52 },
  evening: { sky: "from-ink to-[#1f7f86] text-white", light: "#ffe9c9", hills: ["#0b4a55", "#083840"], y: 56 },
};

/** The part of the day in Bangladesh. */
function partOfDay(): keyof typeof SKIES {
  const hour = new Date(Date.now() + 6 * 3600_000).getUTCHours();
  return hour < 4 || hour >= 17 ? "evening" : hour < 12 ? "morning" : "afternoon";
}

export function SkyGreeting({ name }: { name?: string }) {
  const part = partOfDay();
  const { sky, light, hills, y } = SKIES[part];
  return (
    <header className={cn("relative isolate flex min-h-44 flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-r p-6 sm:min-h-52 sm:p-8", sky)}>
      <svg viewBox="0 0 600 208" preserveAspectRatio="xMaxYMax slice" className="absolute -right-20 bottom-0 -z-10 h-full w-150 max-w-none sm:right-0" aria-hidden>
        {part === "evening" && <path d="M330 48h.1M392 92h.1M424 28h.1M560 34h.1M574 98h.1M286 104h.1" stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" />}
        <g className="scene-sun">
          <circle cx="500" cy={y} r="70" fill={light} opacity=".22" />
          {part === "evening" ? <path d={`M492 ${y - 32}a34 34 0 1 0 38 44 28 28 0 0 1-38-44Z`} fill={light} /> : <circle cx="500" cy={y} r="34" fill={light} />}
        </g>
        <path d="M300 208c60-60 150-70 300-54v54Z" fill={hills[0]} />
        <path d="M380 208c70-34 140-36 220-22v22Z" fill={hills[1]} />
      </svg>
      <h1 className="max-w-[16ch] text-3xl font-extrabold sm:text-5xl">
        Good {part}, {name}
      </h1>
    </header>
  );
}
