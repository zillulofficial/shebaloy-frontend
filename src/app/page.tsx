import SiteLayout, { generateMetadata } from "@/src/app/(site)/layout";
import { HomePage } from "@/src/app/segments/HomePageSegments/HomePage";

export { generateMetadata };

export default function Page() {
  return (
    <SiteLayout>
      <HomePage />
    </SiteLayout>
  );
}
