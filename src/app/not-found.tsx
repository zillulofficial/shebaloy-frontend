import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { SleepingHouse } from "@/src/app/segments/SitePageSegments/SleepingHouse";

export default function NotFound() {
  return (
    <SleepingHouse title="There is no page here" text="The address may be old or mistyped.">
      <Link href="/" className={buttonVariants({ variant: "coral", size: "lg", round: true, className: "font-semibold" })}>
        Go to the front page
      </Link>
    </SleepingHouse>
  );
}
