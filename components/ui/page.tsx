import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PageHeader({ title, description, actionLabel, actionHref, action }: { title: string; description?: string; actionLabel?: string; actionHref?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action ? action : actionLabel && actionHref ? (
        <Link href={actionHref}><Button>{actionLabel}</Button></Link>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, actionHref }: { title: string; description?: string; actionLabel?: string; actionHref?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <h3 className="text-base font-medium text-slate-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      {actionLabel && actionHref && <div className="mt-4"><Link href={actionHref}><Button>{actionLabel}</Button></Link></div>}
    </div>
  );
}
