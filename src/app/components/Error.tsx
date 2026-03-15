import Image from "next/image";

type ErrorProps = {
  statusCode?: number;
  title?: string;
  message: string;
  eyebrow?: string;
  hint?: string;
};

export default function Error({
  statusCode,
  title = "Algo ha salido mal",
  message,
  eyebrow = "Error",
  hint,
}: ErrorProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,#1e293b,transparent_22%),radial-gradient(circle_at_bottom_right,#1d4ed8,transparent_26%),linear-gradient(180deg,#020617_0%,#09090b_52%,#111827_100%)] px-4 py-6 text-zinc-100 sm:px-6 sm:py-10">
      <main className="mx-auto flex w-full max-w-5xl flex-col">
        <section className="overflow-hidden rounded-[28px] border border-white/10 bg-white/6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
          <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="inline-flex w-fit items-center gap-3 rounded-full bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-200 ring-1 ring-amber-400/20">
                <span>{eyebrow}</span>
                {statusCode ? (
                  <span className="rounded-full bg-black/20 px-2 py-0.5 text-xs text-amber-100 ring-1 ring-amber-400/20">
                    {statusCode}
                  </span>
                ) : null}
              </div>

              <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {title}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base lg:text-lg">
                {message}
              </p>

              {hint ? (
                <div className="mt-6 rounded-2xl bg-white/6 p-4 text-sm leading-6 text-zinc-300 ring-1 ring-white/10">
                  {hint}
                </div>
              ) : null}
            </div>

            <div className="relative flex min-h-[220px] items-center justify-center bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_24%),linear-gradient(180deg,#1f2937_0%,#0f172a_45%,#172554_100%)] p-6 sm:min-h-[260px] sm:p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.12),transparent_26%),radial-gradient(circle_at_75%_70%,rgba(255,255,255,0.08),transparent_22%)]" />
              <div className="relative flex items-center justify-center">
                <div className="absolute h-40 w-40 rounded-full bg-sky-300/20 blur-3xl sm:h-48 sm:w-48" />
                <Image
                  src="/porygon.png"
                  alt="Porygon"
                  width={220}
                  height={220}
                  className="relative h-auto w-[160px] drop-shadow-[0_24px_40px_rgba(59,130,246,0.22)] sm:w-[190px] lg:w-[220px]"
                  priority
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
