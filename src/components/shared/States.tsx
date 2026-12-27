import { CloudOff, Inbox, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/src/lib/api";

export function EmptyState({ title, text, icon: Icon = Inbox, children }: { title: string; text?: string; icon?: LucideIcon; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-linear-135 from-secondary to-mint/40 text-primary">
        <Icon className="size-7 fill-current/15" aria-hidden />
      </span>
      <p className="font-display text-lg font-semibold text-foreground">{title}</p>
      {text && <p className="mt-1 max-w-sm text-muted-foreground">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <EmptyState icon={CloudOff} title="This didn't load" text={errorMessage(error)}>
      {retry && (
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      )}
    </EmptyState>
  );
}

export function LoadingRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
    </div>
  );
}

type Query<T> = { data: T | undefined; error: unknown; isPending: boolean; refetch: () => unknown };

/** Shows loading, error or the data of one query. */
export function QueryView<T>({ query, rows, children }: { query: Query<T>; rows?: number; children: (data: T) => React.ReactNode }) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.isPending) return <LoadingRows rows={rows} />;
  return <ErrorState error={query.error} retry={() => void query.refetch()} />;
}
