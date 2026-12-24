import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/src/components/shared/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <Logo />
      <h1 className="text-3xl font-bold text-foreground">There is no page here</h1>
      <Link href="/" className={buttonVariants()}>
        Go to the front page
      </Link>
    </main>
  );
}
