# EcoShare AI

EcoShare AI helps donors list surplus resources and approved NGOs find, claim, and collect them. The listing form can use OpenAI to read a photo, and Google Maps can geocode addresses, show donation pins, calculate travel estimates, and open pickup directions.

## Stack and project layout

- Frontend: React + Vite, Bootstrap, React Router, Axios, Socket.IO client
- Backend: Node.js ES modules, Express 5, Mongoose, JWT, bcrypt
- Services: MongoDB, local file storage, OpenAI, Google Maps Platform, SMTP email
- The active backend is `backend/server.js` → `backend/app.js`. `backend/src/` is an older draft and is not used by the run commands below.

```text
Ecoshare-ai/
├── backend/
│   ├── config/ controllers/ middleware/ models/ routes/
│   ├── scripts/ services/ tests/ utils/ validators/
│   ├── app.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/components/
    ├── src/context/
    ├── src/pages/{donor,ngo,admin}/
    ├── src/services/
    └── package.json
```

## Requirements

- Node.js 20.19+ and npm
- MongoDB running locally (default URI below), or a MongoDB Atlas URI
- SMTP credentials for password-reset emails
- OpenAI API key for photo analysis and natural-language search
- Google Maps browser key and server key for all map features

The app starts without OpenAI or Maps keys, but those features return a clear configuration error or use the documented travel estimate. For live routing and address lookup, enable billing and the Google Maps Routes API and Geocoding API for the project that owns `GOOGLE_MAPS_SERVER_KEY`; allow both APIs in the server key restrictions. Distance Matrix API (Legacy) is no longer available to enable for new Cloud projects. SMTP is only needed for password-reset emails; users can sign in immediately after registration. NGOs still need admin approval before using NGO features.

## 1. Configure and run the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set at least `MONGO_URI`, a long random `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. The default MongoDB database is `user`; new accounts are stored in the existing `admins`, `donors`, and `ngos` collections, while donations remain in `donations`. Accounts already in the previous `users` collection remain readable and are not deleted. Uploaded files are stored locally in `backend/uploads`, and their paths are saved in MongoDB. The easiest Gmail setup uses only two email settings: set `GMAIL_USER` to your Gmail address and `GMAIL_APP_PASSWORD` to a Google App Password. Create the App Password in your Google Account after enabling 2-Step Verification; do not use your regular Google password. The app configures Gmail SMTP automatically and uses `GMAIL_USER` as the sender. Restart the backend after changing `.env`. Other SMTP providers can still use `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASSWORD`. Add OpenAI and Google Maps credentials when ready.

Create the first admin and start the API:

```bash
npm run seed:admin
npm run dev
```

The API listens on `http://localhost:5001`. Check it at `http://localhost:5001/api/health`.

Important backend variables:

| Variable | Purpose |
|---|---|
| `PORT` | API port; default `5001` |
| `MONGO_URI`, `MONGO_DB_NAME` | MongoDB connection and database name; defaults to `user` |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Signing key and session lifetime |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Initial admin seed |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | Vision analysis and NGO search filters; model defaults to `gpt-4o` |
| `GOOGLE_MAPS_SERVER_KEY` | Server-side Routes API and Geocoding |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Gmail verification and password-reset email |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_SECURE`, `SMTP_FROM` | Alternative SMTP provider |

## 2. Configure and run the frontend

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Set `VITE_API_BASE_URL` and `VITE_GOOGLE_MAPS_API_KEY` in `frontend/.env`. Restrict the browser key to your frontend’s HTTP referrer and enable Maps JavaScript API, Directions, and any required map APIs in Google Cloud. Keep OpenAI and SMTP secrets in `backend/.env` only.

## 3. Use the app

1. Register a donor, then open the emailed verification link and sign in.
2. Register an NGO with its PDF/JPEG/PNG registration document. Verify its email; then sign in as admin and approve it.
3. As a donor, create a donation, optionally analyze a photo, review the suggested fields, and publish. Food donors can enter an estimated serving count.
4. As an approved NGO, browse/filter donations, switch between list and map, claim one, and mark it collected.
5. Claim and pickup updates appear as live notifications for connected users. Food past its expiry date is marked expired automatically.
6. AI chat turns a natural-language request into validated filters; the backend performs the database query.

## API smoke tests

Cookie authentication is used by the browser. The JWT is httpOnly and is not returned in JSON or stored in localStorage. For curl, save and resend the cookie jar. `CLIENT_URL` must match the browser origin; requests without an `Origin` header are supported for command-line clients.

```bash
# Health
curl http://localhost:5001/api/health

# Register a donor
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Sam Donor","email":"sam@example.com","password":"example-pass-123","role":"donor"}'

# Sign in as the donor. Save the httpOnly cookie.
curl -i -c /tmp/ecoshare-donor-cookies.txt -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sam@example.com","password":"example-pass-123"}'

# Sign in as the seeded admin using a separate cookie jar
curl -i -c /tmp/ecoshare-admin-cookies.txt -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"your-admin-password"}'

# Register an NGO (admin approval is still required)
curl -X POST http://localhost:5001/api/auth/register \
  -F "name=Taylor NGO" \
  -F "email=ngo@example.com" \
  -F "password=example-pass-123" \
  -F "role=ngo" \
  -F "organizationName=Community Aid" \
  -F "registrationNumber=REG-12345" \
  -F "registrationDocument=@./registration.pdf"
# Find the NGO's _id in the pending list, approve it as admin, then sign in
curl -b /tmp/ecoshare-admin-cookies.txt \
  http://localhost:5001/api/admin/ngos/pending
curl -b /tmp/ecoshare-admin-cookies.txt -X PUT \
  http://localhost:5001/api/admin/ngos/NGO_USER_ID/approve
curl -i -c /tmp/ecoshare-ngo-cookies.txt -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ngo@example.com","password":"example-pass-123"}'

# Read the current donor using the donor cookie
curl -b /tmp/ecoshare-donor-cookies.txt http://localhost:5001/api/auth/me

# Create a text-only food donation as the donor
curl -b /tmp/ecoshare-donor-cookies.txt -X POST http://localhost:5001/api/donations \
  -F "title=Surplus meal boxes" \
  -F "category=food" \
  -F "quantity=10 boxes" \
  -F "estimatedMeals=10" \
  -F "pickupAddress=10 Example Street, Sample City"

# Optional donor photo analysis
curl -b /tmp/ecoshare-donor-cookies.txt -X POST http://localhost:5001/api/ai/analyze-image \
  -F "image=@./food-photo.jpg"

# Browse available food donations (use an approved NGO cookie jar)
curl -b /tmp/ecoshare-ngo-cookies.txt \
  "http://localhost:5001/api/donations?status=available&category=food&expiryWithinHours=24"

# Search from an NGO's current coordinates using natural language
curl -b /tmp/ecoshare-ngo-cookies.txt -X POST http://localhost:5001/api/ai/chat-search \
  -H "Content-Type: application/json" \
  -d '{"query":"Show urgent food donations within 10 km","latitude":28.61,"longitude":77.21}'
```

The NGO registration endpoint accepts multipart fields and a required `registrationDocument` file. Admin review links are signed and only returned by the admin-only pending-NGO endpoint. To test live notifications, keep a donor session and an approved NGO session open in separate browsers, then claim and collect a donation.

## Tests and build

```bash
cd backend && npm test
cd frontend && npm run lint
cd frontend && npm run build
```

## Deployment notes

- Use MongoDB Atlas, HTTPS, a production `CLIENT_URL` (for example, `https://ecoshare-frontend.vercel.app`), and `NODE_ENV=production`.
- Configure all SMTP, OpenAI, and Google Maps credentials as backend environment variables.
- Host `frontend/dist` after `npm run build`; set the Vercel `VITE_API_BASE_URL` to the deployed backend URL ending in `/api`. The frontend's localhost fallback is for local development only.
- EcoShare Vercel preview origins matching this project's deployment hostname are allowed automatically; configure the production frontend origin in `CLIENT_URL`.
- With a cross-site frontend/API deployment, the auth cookie is `Secure` and `SameSite=None`; keep the backend origin allowlist narrow.
- Restrict Google keys by API and origin/IP, and monitor billable OpenAI/Maps usage.
- Never commit `.env` files or use real secrets in README examples.
