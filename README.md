# IMovies

[Open the interactive browser demo](https://imovies-booking-29ae.wintrypath7.chatgpt.site)

IMovies is a student cinema booking prototype using React, Vite, Bootstrap Grid, Express, Mongoose and MongoDB. Six fictional films play across two sample cinemas. Prices are in INR.

## Quick tour

1. Choose After Midnight, click Book tickets, then choose a show.
2. Select A1 and A2 for the 11 AM screening. The total is ₹360. Reserve the seats and select a simulated payment method within two minutes.
3. Open My tickets to print a receipt, save it as a PDF or cancel. Try booking the same seats before and after cancellation.
4. Save a film to Watchlist or open it to post a rating and review.
5. Open Admin demo. Add a theatre, add a movie and schedule its show. Switch to Customer view to book it.

The public demo uses browser storage with sample guest and manager roles. Each visitor has a separate dataset. It has no server connection. Use the local server below to demonstrate registration, sign-in and shared inventory.

## Run on Windows

Extract the ZIP, then double-click start.cmd. Node.js 24 and an internet connection for dependency installation are needed. Wait until the terminal prints the address and refresh the page if it opened early. Keep the terminal open.

Alternatively, from this directory in PowerShell run

    npm.cmd ci
    npm.cmd run build
    npm.cmd start

Open http://localhost:8000. Use Sign in → Create account for a customer. The local sample administrator uses admin@imovies.test and Showtime24. To set a different password, set ADMIN_PASSWORD before the first database initialization. Use dummy information only. This server binds to localhost and is intended for coursework.

## MongoDB

With MongoDB running, copy .env.example to .env at the project root. Set MONGO_URI to your connection string, then restart the app. With no MONGO_URI, one local server process persists state in cinema.db. Switching stores creates separate data. Never upload .env or cinema.db.

## Structure and data flow

- client/main.jsx handles catalog, sign-in, seats, checkout and tickets. Admin.jsx handles the management dashboard.
- client/service.js chooses the static browser demo or the server API at build time.
- server/routes and server/controllers handle GET /api for the current view and POST /api for actions. JWTs expire after three hours. Restarting invalidates sessions unless JWT_SECRET is set.
- server/models/store.js stores a single versioned cinema document for this small prototype. A conditional revision update prevents conflicting writes. This approach is limited by MongoDB document size.
- client/shared.js contains domain rules. A show references a movie, theatre, screen and time. A hold references a show, user and seats. A successful simulated payment converts the hold to a booking and records a receipt. Cancellation releases inventory. Reviews and watchlist entries link users to movies.

## Verification

Run npm test for the isolated file-backed integration test and hold expiry test. Set TEST_MONGO_URI to a fresh, disposable MongoDB database to run the same tests there. Tests create sample accounts and reservations. Run npm run demo to build the static version into preview.

## Scope

Availability refreshes every 2.5 seconds. Payment and refund records are simulations. No bank, SMS or email services are contacted. The app displays confirmations in My tickets. Rescheduling requires cancellation and rebooking. The admin can manage movies, create cinemas and shows, review bookings, suspend customers and moderate reviews. The prototype does not validate overlapping show durations or provide production security and monitoring. Seed show dates are based on first launch. Add more from Admin if needed.

## Photography

Sample artwork comes from Unsplash. The original photo identifiers in film order are 1464822759023-fed622ff2c3b, 1519608487953-e999c86e7455, 1470770841072-f978cf4d019e, 1500530855697-b586d89ba3ee, 1446776811953-b23d57bd21aa and 1470071459604-3b5ec3a7fe05.
