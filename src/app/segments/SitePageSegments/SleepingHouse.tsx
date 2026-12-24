import { Logo } from "@/src/components/shared/Logo";

/** The house with its lights off. For a page that is missing or broken: one line of help and one button. */
export function SleepingHouse({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center overflow-hidden bg-linear-to-b from-ink to-deep px-4 pt-10 text-center text-white">
      <Logo light />
      <h1 className="mt-[12vh] text-section font-extrabold">{title}</h1>
      <p className="mt-3 mb-8 max-w-[44ch] text-lg text-white/85">{text}</p>
      {children}
      <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 -z-10 h-[42vh] w-full" aria-hidden>
        <path d="M1090 30a46 46 0 1 0 50 60 38 38 0 0 1-50-60Z" fill="#ffe9c9" opacity=".85" />
        <path d="M0 270c240-80 480-70 760-20s460 20 680-50v220H0Z" fill="#0a4a54" />
        <g transform="translate(570 40)">
          <path d="M150 0 310 128v170H-10V128Z" fill="#7fa9a9" />
          <path d="M-36 146 150-6l186 152" fill="none" stroke="#2f7f7f" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M134 88h32v28h28v32h-28v28h-32v-28h-28v-32h28Z" fill="#0b5560" />
          <path d="M20 190h52v52H20zM228 190h52v52h-52zM116 298v-64a34 34 0 0 1 68 0v64Z" fill="#0b3d46" />
        </g>
        <path d="M0 340c300-60 640-40 900-30s400-30 540-30v140H0Z" fill="#052329" />
      </svg>
    </main>
  );
}
