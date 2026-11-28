# Hostel Hub Portal

Hostel Hub Portal is intended to help PG and hostel operators coordinate accommodation operations in one place, including room and bed availability, resident records, reservations, billing, and documents. Its business goal is to simplify property administration and give operators a clearer view of occupancy and day-to-day operations.

This repository provides a public landing page, sign-in and registration, a protected dashboard, and development mock workflows for hostel operations. It does not include backend services. See [FEATURES_PLANNED.md](FEATURES_PLANNED.md) for what is available in mock mode and what remains before production.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

Install the dependencies:

```sh
npm install
```

Local development uses a built-in mock authentication API when `VITE_API_URL` is unset. A demo account is available:

- Email: `admin@hostelhub.local`
- Password: `Password123!`

Resident demo account:

- Email: `resident@hostelhub.local`
- Password: `Resident123!`

You can also register an account from the app. Mock accounts exist only in memory and reset when the page reloads; operational mock records persist in browser `localStorage`. To use a real API during development, set `VITE_API_URL` in `.env.local` to its base URL and restart Vite. You can explicitly enable mock mode with `VITE_USE_MOCK_API=true`; do not enable it for production authentication.

Start the development server:

```sh
npm run dev
```

Vite prints the local URL when the server starts (normally `http://localhost:5173`).

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check and create the production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run type-check` | Run the TypeScript compiler without emitting files. |
| `npm run lint` | Run ESLint on TypeScript and TSX files. |

## Dependencies

The application uses React 18, React Router, Material UI, Axios, Zustand, Notistack, and date-fns. Emotion provides Material UI styling. Development tooling includes TypeScript, Vite, the React Vite plugin, and ESLint.

The package manifest is the source of truth for dependency versions and scripts: [package.json](package.json).

## Current routes

- `/` — public landing page
- `/login` — choose staff or resident sign-in
- `/login/staff` — admin and manager sign-in
- `/login/resident` — resident sign-in
- `/register` — registration form
- `/dashboard` — protected dashboard
- `/modules/rooms`, `/modules/residents`, `/modules/bookings`, `/modules/billing`, `/modules/documents`, `/modules/analytics` — protected management modules
- Other paths — not-found page

## Authentication API

The frontend calls these endpoints on the configured API server:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/logout`

In mock mode, the frontend provides local responses for these authentication endpoints. Otherwise, the API must implement the request and response contract expected by the frontend; no backend implementation is included in this repository. For a separately hosted API, configure it to allow requests from the deployed frontend origin. The frontend stores the auth token in browser `localStorage` and sends it as a bearer token.

Mock mode also provides list, create, update, and delete endpoints for rooms, residents, bookings, invoices, payments, and documents. The mock workspace is saved in browser `localStorage`; uploaded files are limited to 1 MB. Production integration must provide equivalent APIs and durable, access-controlled document storage.

`VITE_API_URL` is embedded in the client-side build and is visible to users. Do not put secrets in frontend environment variables.

## Production deployment

This frontend is a static single-page application. It needs a static web host or CDN; it does not need a Node.js server at runtime. A production login experience also depends on an independently deployed authentication API. This repository does not include that backend.

### Before release

- Deploy the authentication API and verify that it implements `POST /api/auth/login`, `POST /api/auth/register`, and `POST /api/auth/logout` with the request and response contract used by the frontend. Login and registration expect a response containing a `token` and `user`.
- Configure the API for the production frontend origin. For cross-origin requests, allow the required `Authorization` and `Content-Type` headers and handle CORS preflight requests.
- Choose HTTPS URLs for both the frontend and API. Browsers block insecure API calls from an HTTPS frontend.
- Set `VITE_API_URL` in the build environment to the API base URL, for example `https://api.example.com`. This value is compiled into the frontend at build time, so changing a hosting environment variable after the build requires rebuilding and redeploying.
- Do not put credentials, private keys, or other secrets in `VITE_*` variables; frontend configuration is visible to users.

### Deploy using Vercel

1. Deploy the authentication API first and note its HTTPS base URL. The API is not part of this repository; without it, users cannot sign in or register.
2. Push this repository to GitHub, GitLab, or Bitbucket, then import it as a new project in Vercel.
3. Use the repository root as the project root and set the build command to `npm run build` and the output directory to `dist`. Vercel can detect Vite automatically; verify these settings before deploying.
4. In the Vercel project settings, add `VITE_API_URL` with the production API base URL, such as `https://api.example.com`. Add it to the Production environment (and Preview if preview deployments should use an API). Save the variable before deploying because it is embedded during the build.
5. Deploy the project. Vercel will provide a public `*.vercel.app` URL with HTTPS. To use your own domain, add it under the project's Domains settings and follow the DNS instructions Vercel provides.
6. Confirm the authentication API allows the deployed frontend origin through CORS. If you use a custom domain, allow that origin as well.

Configure the static host to serve `index.html` for client-side routes, allowing direct visits and refreshes on `/login`, `/register`, `/dashboard`, and `/modules/*`. If you change `VITE_API_URL`, trigger a new deployment for the change to take effect.

For a local production-build check before pushing, run:

```sh
npm install
npm run lint
npm run type-check
npm run build
npm run preview
```

### Verify user access

Before announcing the app to users, verify the deployed URL in a browser:

1. Load `/login` and `/register` directly, then refresh each route; confirm the host serves the app rather than a 404.
2. Register or sign in with a test account; confirm the browser reaches the protected dashboard and the API requests succeed.
3. Sign out, then open `/` directly; confirm unauthenticated users are sent to `/login`.
4. Check browser developer tools for CORS, mixed-content, failed API, and missing-asset errors.
5. Confirm the production API is configured for the correct frontend origin and that its credentials and data are managed securely.

The frontend stores its bearer token in `localStorage`, which is accessible to JavaScript running on the page. Apply strong XSS prevention and review whether this storage approach meets your security requirements. Moving tokens to `httpOnly` cookies requires coordinated frontend and API changes.

Room, resident, booking, billing, document, and analytics features currently use mock data and are not connected to production services; see [FEATURES_PLANNED.md](FEATURES_PLANNED.md). Deploying the frontend and authentication API does not make those modules production-ready.

## License

See [LICENSE](LICENSE).
