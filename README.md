# IMovies

[Open the interactive browser demo](https://imovies-booking-29ae.wintrypath7.chatgpt.site)

IMovies is a student cinema booking prototype using React, Vite, Bootstrap Grid, Express, Mongoose and MongoDB. Fourteen films play across two sample cinemas. Prices are in INR.

## Quick tour

1. Choose Interstellar, click Book tickets, then choose a show.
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

Availability refreshes every 2.5 seconds. Payment and refund records are simulations. No bank, SMS or email services are contacted. The app displays confirmations in My tickets. Rescheduling requires cancellation and rebooking. The admin can manage movies, create cinemas and shows, review bookings, suspend customers and moderate reviews. The prototype does not validate overlapping show durations or provide production security and monitoring. Sample shows refresh when the schedule runs out on restart.

## Film artwork

This project uses TMDB data and images and is not endorsed or certified by TMDB. Artwork belongs to the respective rights holders. The screenings and prices are examples for a student project.

- [Interstellar](https://www.themoviedb.org/movie/157336)
- [Avengers: Doomsday](https://www.themoviedb.org/movie/1003596)
- [The Hunger Games](https://www.themoviedb.org/movie/70160)
- [Tenet](https://www.themoviedb.org/movie/577922)
- [The Green Mile](https://www.themoviedb.org/movie/497)
- [Dead Poets Society](https://www.themoviedb.org/movie/207)
- [The Hunger Games: Catching Fire](https://www.themoviedb.org/movie/101299)
- [The Hunger Games: Sunrise on the Reaping](https://www.themoviedb.org/movie/1300968)
- [Gangs of Wasseypur – Part 1](https://www.themoviedb.org/movie/117691)
- [3 Idiots](https://www.themoviedb.org/movie/20453)
- [Memories of Murder](https://www.themoviedb.org/movie/11423)
- [Coco](https://www.themoviedb.org/movie/354912)

- [Gangs of Wasseypur – Part 2](https://www.themoviedb.org/movie/126400)
- [Baththa](https://www.themoviedb.org/movie/1515692)

The upgrade from the eight-film or twelve-film catalog adds new films while preserving existing bookings, favorites, reviews and admin edits.
