import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import type { Metadata } from "next";
import { SiteFooter } from "@/src/app/segments/SitePageSegments/SiteFooter";
import { SiteHeader } from "@/src/app/segments/SitePageSegments/SiteHeader";
import { MobileBar } from "@/src/app/segments/SitePageSegments/MobileBar";
import { MotionProvider } from "@/src/components/motion/MotionProvider";
import { getHospital } from "@/src/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { name, tagline } = await getHospital();
  return { title: { default: tagline ? `${name} · ${tagline}` : name, template: `%s · ${name}` }, description: `Book a doctor at ${name}, see departments and lab prices, and read your reports and bills in one place.` };
}

/** The public website. The hospital's name and logo are filled in on the server, so they never flash. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const hospital = await getHospital();
  const client = new QueryClient();
  client.setQueryData(["hospital"], hospital);
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <MotionProvider>
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:font-semibold">
          Skip to the content
        </a>
        <div className="site flex min-h-dvh flex-col bg-card">
          <SiteHeader />
          <main id="content" className="flex-1">
            {children}
          </main>
          <SiteFooter hospital={hospital} />
          <MobileBar emergencyPhone={hospital.emergencyPhone} />
        </div>
      </MotionProvider>
    </HydrationBoundary>
  );
}
