import { loginAction } from "@/app/admin/actions";
import { Field, MessageBanner } from "@/app/admin/components/ui";

export function DatabaseUnavailableView({
  errorMessage,
  successMessage,
}: {
  errorMessage: string | null;
  successMessage: string | null;
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#3f3f46,transparent_18%),radial-gradient(circle_at_bottom_right,#1d4ed8,transparent_20%),linear-gradient(180deg,#050816_0%,#09090b_60%,#111827_100%)] px-6 py-12 text-white">
      <main className="mx-auto max-w-4xl">
        <section className="rounded-[32px] border border-white/10 bg-white/6 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-zinc-400">Admin</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            No se puede abrir el panel todavia
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">
            `/admin` necesita acceso a PostgreSQL para validar usuarios, sesiones y
            auditoria. Ahora mismo la base de datos no responde.
          </p>
          <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            Configura una <code>DATABASE_URL</code> y una <code>DIRECT_URL</code> reales en
            `/.env`.
          </div>
          <div className="mt-6 space-y-3">
            {errorMessage ? <MessageBanner tone="error" text={errorMessage} /> : null}
            {successMessage ? <MessageBanner tone="success" text={successMessage} /> : null}
          </div>
        </section>
      </main>
    </div>
  );
}

export function LoginView({
  adminUsersCount,
  errorMessage,
  successMessage,
}: {
  adminUsersCount: number;
  errorMessage: string | null;
  successMessage: string | null;
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#52525b,transparent_18%),radial-gradient(circle_at_bottom_right,#1d4ed8,transparent_20%),linear-gradient(180deg,#050816_0%,#09090b_60%,#111827_100%)] px-6 py-12 text-white">
      <main className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[32px] border border-white/10 bg-white/6 p-8 shadow-[0_30px_90px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-zinc-400">
            GLC Sevilla Admin
          </p>
          <h1 className="mt-4 max-w-xl text-5xl font-semibold tracking-tight text-white">
            Un panel privado, sobrio y seguro para la liga.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-400">
            No hay registro publico. Solo los usuarios creados por el superadmin pueden
            entrar, y cada accion queda asociada a su identidad en la auditoria.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-zinc-400">Usuarios admin</p>
              <p className="mt-3 text-3xl font-semibold text-white">{adminUsersCount}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-zinc-400">Acceso</p>
              <p className="mt-3 text-lg font-semibold text-white">/admin</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-zinc-400">Auditoria</p>
              <p className="mt-3 text-lg font-semibold text-white">Siempre activa</p>
            </div>
          </div>
        </section>

        <section className="rounded-[32px] border border-white/10 bg-black/25 p-8 shadow-[0_30px_90px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Iniciar sesion</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Introduce tus credenciales para acceder al panel de administracion.
          </p>

          <div className="mt-6 space-y-3">
            {errorMessage ? <MessageBanner tone="error" text={errorMessage} /> : null}
            {successMessage ? <MessageBanner tone="success" text={successMessage} /> : null}
          </div>

          <form action={loginAction} className="mt-6 space-y-4">
            <Field label="Usuario" name="username" required />
            <Field label="Contrasena" name="password" type="password" required />
            <button className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-medium text-zinc-950 transition hover:bg-zinc-200">
              Entrar
            </button>
          </form>

          {adminUsersCount === 0 ? (
            <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              Todavia no existe ningun usuario admin. Crea el primero con
              <code className="mx-1 rounded bg-black/20 px-1.5 py-0.5">npm run create:admin-user</code>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
