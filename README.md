# GLC Sevilla (Next.js + Prisma)

Frontend web app built with **Next.js (App Router)** and **Prisma** using **PostgreSQL**, ready to deploy on **Netlify**.

## Development

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Database (Prisma + PostgreSQL)

The project uses Prisma with an external PostgreSQL database.

- `DATABASE_URL`: pooled runtime connection for the app
- `DIRECT_URL`: direct connection for Prisma CLI and migrations
- Schema: `prisma/schema.prisma`
- Prisma client: `@prisma/client`

### Common Prisma commands

```bash
# Generate/refresh Prisma client
npx prisma generate

# Create a new migration after changing schema
npx prisma migrate dev

# Apply migrations in production
npx prisma migrate deploy

# Seed default GLC deck types
npm run seed:deck-types

# Import league data exported from Excel as CSV
npm run import:league-data
```

## Import from Excel

The project includes a CSV import flow under `data/import`.

1. Export each Excel sheet to CSV.
2. Copy the templates from:
   - `data/import/players.csv.example`
   - `data/import/seasons.csv.example`
   - `data/import/tournaments.csv.example`
   - `data/import/results.csv.example`
   - `data/import/hall_of_fame.csv.example`
3. Remove the `.example` suffix and fill them with your real data.
4. Run `npm run seed:deck-types`.
5. Run `npm run import:league-data`.

Import order is handled automatically, but the data should follow these rules:

- `tournaments.csv` must reference an existing season by name.
- `results.csv` must reference an existing season, tournament, player and deck type.
- `hall_of_fame.csv` must reference an existing season, player and deck type.
- In `results.csv`, `wins + draws + losses` must be equal to `matchesPlayed`.

## API

A public read-only API route is available at `/api/players`:

- `GET /api/players` - returns the list of players.

## Deploy to Netlify

This project is intended to deploy to **Netlify** using the built-in Next.js support.

1. Create a Netlify site and connect your Git repository.
2. Add both `DATABASE_URL` and `DIRECT_URL` environment variables in Netlify.
3. Use the pooled connection for `DATABASE_URL` and the direct connection for `DIRECT_URL`.
4. Netlify will run the project build command from `netlify.toml`:

```bash
npm run netlify-build
```

5. The publish directory is:

```
.next
```

The build command runs:

- `prisma generate`
- `prisma migrate deploy`
- `next build`

## Admin area

The private admin area lives at `/admin`.

- There is no public registration flow.
- Only existing admin users can sign in.
- Only `SUPER_ADMIN` users can create additional admin accounts.
- Admin sessions are stored server-side in the database using opaque tokens in `httpOnly` cookies.
- Every admin action is recorded in `AuditLog` with the authenticated user who executed it.

### Create the first superadmin

```bash
$env:ADMIN_USERNAME="admin"
$env:ADMIN_DISPLAY_NAME="Administrador"
$env:ADMIN_PASSWORD="change-this-with-12-plus-chars"
npm run create:admin-user
```

Optional:

```bash
$env:ADMIN_ROLE="SUPER_ADMIN"
```

## Notes

- The app uses the `src/app` directory (Next.js App Router).
- The home page is forced to dynamic Node.js rendering so Prisma does not run at static build time.
- Use `.env.example` as the template for local and Netlify environment variables.
- Recommended production setup for Netlify: managed serverless PostgreSQL such as Neon.
