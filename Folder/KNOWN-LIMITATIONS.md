# Verification and limitations
- Dependency installation attempted offline and online; offline cache missing, online attempt timed out. Frontend build, lint, dependency audit, browser and dependency-backed integration tests remain unverified.
- No live Firebase, MongoDB, Gemini or Stripe credentials supplied. Test these in a staging environment, including duplicate webhook delivery and concurrent generation with only 10 credits.
- Credit reservation is atomic, but process termination or database outage between reservation and note creation/refund can strand credits. Durable reconciliation is future work. Payment session IDs are stored on the user document; migrate to a durable ledger for high volume. Existing payment history is not backfilled.
- Rate limiter is process-local; use shared rate limiting and correct proxy configuration for multi-instance deployment.
- PDF export remains text-based; embedded charts, diagrams and comprehensive Unicode support are not implemented. Optional quizzes, flashcards, search/edit/delete, dashboard and transaction history were not added.
- Authentication uses Firebase Identity Toolkit account lookup rather than Firebase Admin SDK to avoid adding unavailable dependencies. Live identity verification still needs testing.
