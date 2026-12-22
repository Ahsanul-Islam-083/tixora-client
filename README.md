# Tixora Client

Next.js front-end for **Tixora**, an event discovery and ticketing platform where attendees find and book events, organizers manage organizations and events, and admins moderate the platform. Payments use Stripe Checkout, and authentication uses Better Auth with role-based access control.

## Tech Stack

- Next.js 16 (App Router) and React 19
- Tailwind CSS 4 with HeroUI
- Better Auth with the MongoDB adapter
- Stripe Checkout
- React Hook Form and React Hot Toast
- Motion animations

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

3. Start `tixora-server` on `http://localhost:8080`.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection URI shared with the API server |
| `DB_NAME` | Yes | Database name shared with the API server, for example `tixoraDb` |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used by Better Auth |
| `BETTER_AUTH_URL` | Yes | Public client origin, `http://localhost:3000` locally |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Yes | Public client origin available to browser code |
| `NEXT_PUBLIC_BASE_URL` | Yes | API server URL, `http://localhost:8080` locally |
| `GOOGLE_CLIENT_ID` | Yes for Google login | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes for Google login | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Yes | Stripe test secret key used by the server-side checkout route |
| `STRIPE_PREMIUM_PRICE_ID` | Yes | Stripe Price ID for the organizer premium subscription |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional | ImgBB API key used for image uploads |

Use the same `MONGODB_URI`, `DB_NAME`, and `STRIPE_SECRET_KEY` as `tixora-server`. Google OAuth redirect URI for local development: `http://localhost:3000/api/auth/callback/google`.

Never commit `.env.local` or other secrets.

## Project Structure

```text
tixora-client/
├── src/
│   ├── app/                 # App Router pages, layouts, and API route handlers
│   ├── components/          # Shared UI components
│   ├── boilerplates/        # Reference page components used during development
│   ├── lib/                 # Auth, API, and Stripe helpers
│   └── utils/               # Image upload helpers
├── public/                  # Static assets
├── next.config.mjs
├── jsconfig.json            # `@/*` path alias to `src/*`
└── package.json
```

## Scripts

```bash
npm run dev     # start the development server
npm run build   # create a production build
npm run start   # serve the production build
npm run lint    # run ESLint
```

## Roles

- **Attendee**: browse events, book tickets, and manage bookings and payments.
- **Organizer**: manage an organization, create events, view attendees, and upgrade to premium.
- **Admin**: manage users, roles, blocks, event moderation, bookings, and payments.
