import Link from "next/link";

export function MessageBanner({
  tone,
  text,
}: {
  tone: "error" | "success";
  text: string;
}) {
  const classes =
    tone === "error"
      ? "border-red-500/30 bg-red-500/10 text-red-200"
      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200";

  return <div className={`rounded-2xl border px-4 py-3 text-sm ${classes}`}>{text}</div>;
}

export function ShellCard({
  title,
  description,
  children,
  className = "",
}: Readonly<{
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <section className={`rounded-[32px] border border-white/10 bg-zinc-900/40 p-6 shadow-2xl backdrop-blur-xl ${className}`}>
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-white">{title}</h2>
        <p className="mt-1 text-sm text-zinc-400">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export function GlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-md ${className}`}>
      {children}
    </div>
  );
}

export function AdminButton({
  children,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  icon,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "danger" | "ghost" | "white";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}) {
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-500 border-indigo-400/20 shadow-indigo-900/20",
    secondary: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border-white/5 shadow-black/20",
    danger: "bg-rose-600/10 text-rose-400 hover:bg-rose-600/20 border-rose-500/20",
    ghost: "bg-transparent text-zinc-400 hover:bg-white/5 hover:text-white border-transparent",
    white: "bg-white text-zinc-950 hover:bg-zinc-100 border-white shadow-white/10",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
    lg: "px-6 py-3.5 text-base",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl border font-bold transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none shadow-lg ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {icon && <span className="opacity-70">{icon}</span>}
      {children}
    </button>
  );
}

export function MetricCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon?: React.ReactNode;
}) {
  return (
    <article className="group relative overflow-hidden rounded-[32px] border border-white/10 bg-zinc-900/50 p-6 shadow-xl transition-all hover:border-white/20 hover:bg-zinc-900/80">
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-indigo-500/10 blur-3xl transition-all group-hover:bg-indigo-500/20" />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">{label}</p>
          <p className="mt-3 text-4xl font-black tracking-tight text-white tabular-nums">{value}</p>
        </div>
        {icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-zinc-400 shadow-inner group-hover:text-white transition-colors">
            {icon}
          </div>
        )}
      </div>
      <p className="mt-4 text-xs font-medium text-zinc-500 transition-colors group-hover:text-zinc-400">{detail}</p>
    </article>
  );
}

export function FormButton({
  children,
  tone = "primary",
}: {
  children: React.ReactNode;
  tone?: "primary" | "secondary" | "danger";
}) {
  return (
    <AdminButton variant={tone === "primary" ? "white" : tone === "danger" ? "danger" : "secondary"} size="sm">
      {children}
    </AdminButton>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required = false,
  defaultValue,
  min,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  min?: number;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-bold text-zinc-500 uppercase tracking-widest">
      {label}
      <input
        className="mt-2 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-500/50 focus:bg-white/10"
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        min={min}
      />
    </label>
  );
}

export function FileField({
  label,
  name,
  required = false,
}: {
  label: string;
  name: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-bold text-zinc-500 uppercase tracking-widest">
      {label}
      <input
        className="mt-2 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-zinc-300 file:mr-4 file:rounded-xl file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white file:uppercase file:tracking-widest"
        name={name}
        type="file"
        accept=".csv,text/csv"
        required={required}
      />
    </label>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 px-4 py-10 text-center text-sm font-bold text-zinc-500 uppercase tracking-widest">
      {text}
    </div>
  );
}

export function FilterPill({
  label,
  href,
}: {
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center justify-center rounded-xl border border-white/5 bg-white/5 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
    >
      {label}
    </Link>
  );
}

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="mt-6 flex items-center justify-between gap-4 text-sm text-zinc-400">
      <Link
        href={buildHref(Math.max(1, page - 1))}
        className={`rounded-2xl border px-4 py-2 ${
          page === 1
            ? "pointer-events-none border-white/5 bg-white/5 text-zinc-600"
            : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
        }`}
      >
        Anterior
      </Link>
      <p>
        Pagina {page} de {totalPages}
      </p>
      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        className={`rounded-2xl border px-4 py-2 ${
          page === totalPages
            ? "pointer-events-none border-white/5 bg-white/5 text-zinc-600"
            : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
        }`}
      >
        Siguiente
      </Link>
    </div>
  );
}

export function StatTable({
  headers,
  children,
}: {
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/8">
      <table className="min-w-full divide-y divide-white/8 text-sm">
        <thead className="bg-white/5 text-left text-zinc-400">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/8 bg-black/10 text-zinc-200">{children}</tbody>
      </table>
    </div>
  );
}
