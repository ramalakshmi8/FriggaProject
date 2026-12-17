# ExamNotes AI
Original MERN application, security and reliability revision. Generates exam notes, revision points, questions, charts and diagrams; saves history and exports PDFs. Stripe credit purchases and Firebase Google sign-in.

## Setup (Node 22)
Copy backend/.env.example and client/.env.example to .env in their respective directories. Configure MongoDB, a random JWT secret of at least 32 characters, Firebase API key (same project as client/src/utils/firebase.js), Gemini and Stripe test keys. Enable Google sign-in and authorize your frontend domain in Firebase. Change Firebase project configuration in the client if using a different project.

Backend: `cd backend && npm ci && npm test && npm start`.
Frontend (separate terminal): `cd client && npm ci && npm run dev`.
Production build: `cd client && npm run build`. Deploy dist with SPA fallback. Set NODE_ENV=production and HTTPS origins for deployed backend; configure CLIENT_URL and VITE_API_URL without trailing slash. Cross-site cookies may be blocked by browsers; use same-site deployment where possible.
Stripe webhook: POST /api/credits/webhook, checkout.session.completed; configure signing secret. Use test mode first. Rotate JWT secret before deploying to invalidate tokens issued by the old insecure login. Review historical payment events and balances before migration.

New accounts receive 50 credits; generation costs 10. Existing balances unchanged. AI importance and charts are estimates, not verified exam statistics.

## Verification
See TEST-RESULTS.txt and KNOWN-LIMITATIONS.md. No live service verification claimed.
