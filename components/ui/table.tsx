import { cn } from "@/utils";

export function Table({ className, ...props }: React.HTMLAttributes<HTMLTableElement>) {
  return <div className="overflow-x-auto"><table className={cn("w-full text-sm", className)} {...props} /></div>;
}
export function THead(props: React.HTMLAttributes<HTMLTableSectionElement>) { return <thead className="bg-slate-50 text-left text-slate-600" {...props} />; }
export function TBody(props: React.HTMLAttributes<HTMLTableSectionElement>) { return <tbody className="divide-y divide-border bg-white" {...props} />; }
export function TR(props: React.HTMLAttributes<HTMLTableRowElement>) { return <tr className="hover:bg-slate-50/70" {...props} />; }
export function TH({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) { return <th className={cn("px-4 py-3 font-medium", className)} {...props} />; }
export function TD({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) { return <td className={cn("px-4 py-3 text-slate-700", className)} {...props} />; }
