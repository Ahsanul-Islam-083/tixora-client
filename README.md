# Tixora Client

Next.js App Router front end for **Tixora**, an event discovery and ticketing platform. Attendees browse events and book seats through Stripe Checkout, organizers manage their organization and events, and admins moderate events, users, bookings, and payments.

Authentication and authorization use Better Auth with role-based access control. All mutations go through the Next.js server to the Express API in `tixora-server`, so the browser never stores a JWT or talks to the API directly.

## Features

### Public and attendee

- Home page with hero search, featured events, top organizers, platform stats, and testimonials.
- Event catalog with search, category/location/price/date filters, sorting, pagination, and shared loading/error/empty states.
- Event details with seat availability, booking widget, and ticket checkout.
- Email/password registration and login with Zod validation, optional Google OAuth, and safe redirect-back handling.
- Attendee dashboard with booking and spending stats, tickets, payment history, and seat cancellation.
- Payment result pages that verify the Stripe Checkout Session on the server before confirming a booking.
- Responsive mobile navigation and accessible dialogs, account menu, and dashboard drawer.

### Organizer

- Organizer dashboard with event, moderation, revenue, ticket, and unique-attendee stats.
- Organization profile with logo upload, website, location, and description.
- Create and edit events with banner upload, validation, and moderation resubmission.
- Free-tier event limit (3 events) with a Stripe subscription upgrade to Premium for unlimited events.
- Attendee management with booking completion and search/filter controls.
- Payment result page that verifies the premium subscription before activating it.

### Admin

- Platform overview with user, moderation, booking, revenue, and premium stats.
- User management with role changes and account blocking, including last-admin and self-protection guards.
- Event moderation with approve/reject flows and rejection reasons.
- Booking management with cancellation and seat release.
- Payment history with filters, search, sorting, and pagination.

## Tech Stack

- Next.js 16 (App Router, Server Components, Server Actions) and React 19
- Tailwind CSS 4 with HeroUI
- Better Auth with the MongoDB adapter and JWT plugin
- Stripe Checkout with the server-side `stripe` SDK
- React Hook Form with Zod validation
- React Hot Toast and React Icons
- ImgBB for event banner and organization logo uploads

## Prerequisites

- Node.js 20.9 or newer
- A MongoDB database (local or Atlas)
- A Stripe test account with a test secret key and a recurring Price ID for Premium
- Optional: Google OAuth credentials and an ImgBB API key
- A running `tixora-server` instance using the same MongoDB URI and database name

## Getting Started

1. Install dependencies in both projects:

   ```bash
   cd tixora-client
   npm install

   cd ../tixora-server
   npm install
   ```

2. Create `tixora-client/.env.local` from `.env.example` and fill in the values described below.

3. Create `tixora-server/.env` from its `.env.example`. Use the same `MONGODB_URI`, `DB_NAME`, and `STRIPE_SECRET_KEY` as the client, and set `CLIENT_URL=http://localhost:3000`.

4. Start the client first. The server's admin seed script calls Better Auth's sign-up endpoint on the client.

   ```bash
   npm run dev
   ```

5. In another terminal, start the API server:

   ```bash
   cd tixora-server
   npm run dev
   ```

6. Seed the admin account from `tixora-server` while the client is running:

   ```bash
   npm run seed
   ```

   The script creates the admin through Better Auth or promotes an existing user, then ensures indexes. It is safe to run again.

7. Open `http://localhost:3000` and an API health check at `http://localhost:8080/api/health`.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection URI shared with `tixora-server` |
| `DB_NAME` | Yes | Database name shared with `tixora-server`, for example `tixoraDb` |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used by Better Auth; configure it before running builds |
| `BETTER_AUTH_URL` | Yes | Public client origin, `http://localhost:3000` locally |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Yes | Public client origin available to browser code |
| `NEXT_PUBLIC_BASE_URL` | Yes | API server URL, `http://localhost:8080` locally |
| `STRIPE_SECRET_KEY` | Yes for payments | Stripe test secret key (`sk_test_...`) used only in the server-side checkout route |
| `STRIPE_PREMIUM_PRICE_ID` | Yes for payments | Stripe recurring Price ID for the organizer Premium subscription |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth client ID; Google login is enabled only when both Google values are set |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional | ImgBB API key used for banner and logo uploads |
| `NEXT_PUBLIC_SITE_URL` | Optional | Public site origin used when building Stripe success/cancel URLs; falls back to `BETTER_AUTH_URL` |

For local development with Google login, configure the redirect URI `http://localhost:3000/api/auth/callback/google`.

Never commit `.env.local` or other secrets.

## Project Structure

```text
tixora-client/
├── src/
│   ├── app/
│   │   ├── (mainLayout)/      # Public pages: home, events, event details, payment result, cancel
│   │   ├── (dashboardLayout)/ # Role dashboards and organizer management pages
│   │   ├── api/
│   │   │   ├── auth/[...all]/ # Better Auth route handler
│   │   │   └── checkout_sessions/ # Server-only Stripe Checkout Session creation
│   │   ├── login/             # Sign-in page
│   │   ├── register/          # Attendee/organizer sign-up page
│   │   └── unauthorized/      # Role/blocked access guidance
│   ├── components/            # Navbar, dashboard shell, tables, modals, forms, cards
│   ├── hooks/                 # Dialog behavior and sign-out helpers
│   ├── lib/
│   │   ├── api/               # Server-side fetch helpers, session guards, data and actions
│   │   ├── validations/       # Zod schemas for auth, events, and organizations
│   │   ├── auth.js            # Better Auth server configuration and JWT plugin
│   │   ├── auth-client.js     # Better Auth React client
│   │   ├── getTokenServer.js  # Server-only short-lived JWT retrieval
│   │   └── stripe.js          # Server-only Stripe client
│   ├── utils/                 # Formatting, UI-state, validation, and checkout helpers
│   └── proxy.js               # Dashboard route guard for auth, blocks, and roles
├── public/                    # Static assets
├── .env.example
├── jsconfig.json              # `@/*` path alias to `src/*`
├── next.config.mjs
└── package.json
```

## Routes

### Public

| Route | Description |
| --- | --- |
| `/` | Home page with featured content and platform statistics |
| `/events` | Searchable, filterable, paginated event catalog |
| `/events/[id]` | Event details and booking widget |
| `/login`, `/register` | Authentication pages |
| `/payment-success?session_id=...` | Verifies and confirms a ticket booking |
| `/cancel?session_id=...` | Checkout cancelled page with role-aware return actions |
| `/unauthorized` | Access denied or blocked-account page |

### Dashboard

| Route | Role | Description |
| --- | --- | --- |
| `/dashboard/attendee` | Attendee | Overview, stats, and upcoming bookings |
| `/dashboard/attendee/tickets` | Attendee | Tickets and booking cancellation |
| `/dashboard/attendee/payments` | Attendee | Payment history |
| `/dashboard/organizer` | Organizer | Overview, stats, and premium upgrade |
| `/dashboard/organizer/organization` | Organizer | Create or edit the organization profile |
| `/dashboard/organizer/add-event` | Organizer | Create an event |
| `/dashboard/organizer/manage-events` | Organizer | Edit/delete events and view moderation status |
| `/dashboard/organizer/attendees` | Organizer | Attendees for organizer events and completion actions |
| `/dashboard/organizer/premium-success?session_id=...` | Organizer | Verifies and activates Premium |
| `/dashboard/admin` | Admin | Platform overview |
| `/dashboard/admin/users` | Admin | Users, roles, and blocks |
| `/dashboard/admin/events` | Admin | Event moderation |
| `/dashboard/admin/bookings` | Admin | Booking management and cancellation |
| `/dashboard/admin/payments` | Admin | Payment history |

`src/proxy.js` matches `/dashboard/:path*` and redirects unauthenticated users to `/login?redirect=...`, blocked users to `/unauthorized?reason=blocked`, and role mismatches to `/unauthorized`. Server pages and API calls also enforce authentication, block status, and roles.

## API Routes

| Route | Description |
| --- | --- |
| `ALL /api/auth/[...all]` | Better Auth handler for sign-up, sign-in, Google OAuth, sessions, sign-out, and JWKS/JWT |
| `POST /api/checkout_sessions` | Creates a Stripe Checkout Session for an attendee ticket booking or an organizer Premium subscription |

The checkout route rejects guests, blocked accounts, and role mismatches. For ticket bookings it loads the event from the API server, checks that the event is upcoming and has enough capacity, and computes the price from server data instead of trusting browser input. It uses `NEXT_PUBLIC_SITE_URL`, then `BETTER_AUTH_URL`, then the request origin for Stripe success/cancel URLs.

## Authentication and Token Storage

- Better Auth owns email/password accounts, optional Google login, and sessions through the MongoDB adapter.
- The JWT plugin issues short-lived (15 minute) tokens containing the user id, email, name, and role.
- The browser stores only Better Auth's `httpOnly` session cookie. **No JWT is stored in browser storage or exposed to client code.**
- Server Components, Server Actions, and route handlers call `getTokenServer()` to mint a JWT and send it as `Authorization: Bearer <token>` to `tixora-server` through `src/lib/api/server.js`.
- The API server verifies the JWT through the client's remote JWKS endpoint and re-checks role and blocked status from MongoDB, so role changes and blocks take effect immediately.
- Dashboard guards are layered: the route proxy, server page guards (`roleValidator`/`getUser`), and the API server all enforce access.

## Payments

1. An attendee selects a quantity on an event page, or an organizer clicks the Premium upgrade button.
2. The client calls `POST /api/checkout_sessions`; the server validates the account and request and creates the Stripe Checkout Session.
3. Stripe redirects back to the matching result page with `session_id`.
4. The result page's Server Component calls `tixora-server` to verify the session directly with Stripe before confirming the booking or activating Premium. The API records the payment and updates seat capacity or entitlements idempotently, so refreshes and retries are safe.
5. Failed or unverified payments render role-aware recovery actions instead of confirming the purchase.

Stripe test card: `4242 4242 4242 4242`, with any future expiry date and any CVC.

## Scripts

```bash
npm run dev     # start the Next.js development server
npm run build   # create a production build (requires configured env values)
npm run start   # serve the production build
npm run lint    # run ESLint
```

## Deployment

Deploy `tixora-client` and `tixora-server` separately, for example Next.js on Vercel and the Express API on Render or Railway.

- Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` to the deployed client origin.
- Set `NEXT_PUBLIC_BASE_URL` to the deployed API URL.
- Set the API server's `CLIENT_URL` to the deployed client origin so CORS and JWKS verification work.
- Use the same `MONGODB_URI` and `DB_NAME` in both services.
- Configure the Stripe test secret key and Premium Price ID in the client; configure the same Stripe secret key in the API server.
- Add the production Google OAuth redirect URI (`https://<client-origin>/api/auth/callback/google`) if Google login is enabled.
- Never expose `STRIPE_SECRET_KEY`, `BETTER_AUTH_SECRET`, or `MONGODB_URI` through `NEXT_PUBLIC_*` variables.
