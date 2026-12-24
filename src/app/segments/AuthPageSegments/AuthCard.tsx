import Link from "next/link";
import { Logo } from "@/src/components/shared/Logo";

export function AuthCard({ title, text, children, footer }: { title: string; text: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="mb-8">
        <Logo />
      </Link>
      <div className="w-full max-w-lg rounded-2xl border bg-card shadow-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-1 mb-6 text-muted-foreground">{text}</p>
        {children}
      </div>
      {footer && <p className="mt-6 text-center text-muted-foreground">{footer}</p>}
    </main>
  );
}
