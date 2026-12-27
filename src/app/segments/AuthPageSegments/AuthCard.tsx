import Link from "next/link";
import { HeroScene } from "@/src/app/segments/HomePageSegments/HeroScene";
import { PauseMotion } from "@/src/components/motion/PauseMotion";
import { Logo } from "@/src/components/shared/Logo";

/** The house at sunrise on one side, the form on the other. On a phone the scene is a band above the form. */
export function AuthCard({ title, text, children, footer }: { title: string; text: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-card lg:grid lg:grid-cols-2">
      <div data-scene className="relative isolate h-60 overflow-hidden bg-deep p-5 text-white lg:sticky lg:top-0 lg:h-dvh lg:p-10">
        <HeroScene className="h-full" />
        <Link href="/" className="inline-flex rounded-lg">
          <Logo light />
        </Link>
        <p className="mt-16 max-w-[14ch] font-display text-section font-extrabold tracking-tight max-lg:hidden">Your visits, prescriptions and reports in one place.</p>
        <PauseMotion className="absolute bottom-6 left-6 max-lg:hidden" />
      </div>
      <div className="relative -mt-8 flex flex-col justify-center rounded-t-3xl bg-card px-4 py-10 sm:px-10 lg:mt-0 lg:rounded-none">
        <div className="mx-auto w-full max-w-lg [&_button[type=submit]]:h-12 [&_button[type=submit]]:w-full [&_button[type=submit]]:rounded-full [&_button[type=submit]]:text-base">
          <h1 className="text-4xl font-extrabold text-ink">{title}</h1>
          <p className="mt-2 mb-8 text-lg text-muted-foreground">{text}</p>
          {children}
          {footer && <p className="mt-8 border-t pt-6 text-muted-foreground">{footer}</p>}
        </div>
      </div>
    </main>
  );
}
