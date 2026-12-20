import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap-grid.min.css";
import "./style.css";
import { request, demo } from "./service";
import { day, seats } from "./shared";
import Admin from "./Admin";

const date = (x) =>
  new Date(x + "T12:00").toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
const art = (m, wide = false) =>
  m.art
    ? "url(./" + m.art + (wide ? "-wide" : "") + ".jpg)"
    : "linear-gradient(135deg,#265064,#141934)";
function App() {
  const [d, set] = state(null),
    [page, P] = state("Movies"),
    [mid, M] = state(null),
    [sid, S] = state(null),
    [list, L] = state([]),
    [err, E] = state(""),
    [q, Q] = state(""),
    [genre, G] = state("All genres"),
    [lang, A] = state("All languages"),
    [feature, F] = state(0),
    [now, T] = state(Date.now()),
    [register, R] = state(false);
  async function run(a, next) {
    try {
      const data = await request(a);
      set(data);
      if (a) E("");
      next?.(data);
    } catch (e) {
      E(e.message);
    }
  }
  useEffect(() => {
    run();
    let t = setInterval(() => {
      T(Date.now());
      if (!document.hidden) run();
    }, 2500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (err) {
      const t = setTimeout(() => E(""), 4500);
      return () => clearTimeout(t);
    }
  }, [err]);
  function go(p) {
    P(p);
    E("");
    S(null);
    L([]);
    Q("");
    G("All genres");
    A("All languages");
    window.scrollTo(0, 0);
  }
  function open(id) {
    M(id);
    go("Show");
  }
  if (!d) return <main>{err || "Loading IMovies…"}</main>;
  const { me, movies, shows, reviews } = d,
    hero = movies.find((x) => x.id === feature) || movies[0],
    m = movies.find((x) => x.id === mid),
    s = shows.find((x) => x.id === sid);
  const mine = (x) => x.user === me?.email,
    saved = (id) => d.favorites.some((x) => x.movie === id);
  const hold = d.holds.find((h) => h.mine && h.show === sid && h.end > now);
  const used = [...d.taken, ...d.holds.filter((h) => h.end > now && !h.mine)]
    .filter((b) => b.show === sid)
    .flatMap((b) => b.seats);
  const filtered = movies.filter(
    (x) =>
      (page !== "Watchlist" || saved(x.id)) &&
      x.title.toLowerCase().includes(q.toLowerCase()) &&
      (genre === "All genres" || genre === x.genre) &&
      (lang === "All languages" || lang === x.language),
  );
  const guard = (fn) => (me ? fn() : go("Sign in"));
  const save = (id) => guard(() => run({ type: "save", movie: id }));
  const field = (k, v, f) => (
    <select aria-label={k} value={v} onChange={(e) => f(e.target.value)}>
      {[
        k,
        ...new Set(
          movies.map((x) => x[k === "All genres" ? "genre" : "language"]),
        ),
      ].map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
  const nav = [
    "Movies",
    "Watchlist",
    "My tickets",
    ...(me?.admin ? ["Admin"] : []),
  ];
  return (
    <>
      <header>
        <div className="wrap top">
          <button className="logo" onClick={() => go("Movies")}>
            <i>▶</i> IMovies
          </button>
          <nav>
            {nav.map((x) => (
              <button
                className={page === x ? "on" : ""}
                key={x}
                onClick={() => (x === "Movies" ? go(x) : guard(() => go(x)))}
              >
                {x}
              </button>
            ))}
          </nav>
          <button
            className="outline"
            onClick={() =>
              demo
                ? run(
                    { type: "switch", who: me.admin ? "guest" : "manager" },
                    () => go(me.admin ? "Movies" : "Admin"),
                  )
                : me
                  ? run({ type: "logout" }, () => go("Movies"))
                  : go("Sign in")
            }
          >
            {demo
              ? me.admin
                ? "Customer view"
                : "Admin demo"
              : me
                ? "Sign out · " + me.name
                : "Sign in"}
          </button>
        </div>
      </header>
      <main className="wrap">
        {err && <aside role="alert">{err}</aside>}
        {page === "Movies" && hero && (
          <section
            className="hero"
            style={{ backgroundImage: art(hero, true) }}
          >
            <div className="copy">
              <small>✦ &nbsp; IN THE SPOTLIGHT　{hero.year}</small>
              <h1 className={hero.title.length > 24 ? "long" : ""}>
                {hero.title}
              </h1>
              <div>
                {hero.genre}　·　{hero.language}　·　{hero.minutes} min
              </div>
              <p>{hero.story}</p>
              <button className="primary" onClick={() => open(hero.id)}>
                Book tickets　↗
              </button>{" "}
              <button className="outline" onClick={() => save(hero.id)}>
                {saved(hero.id) ? "✓ Saved" : "+ Watchlist"}
              </button>
            </div>
            <div className="dots">
              {movies.map((x) => (
                <button
                  aria-label={"Feature " + x.title}
                  key={x.id}
                  className={x === hero ? "lit" : ""}
                  onClick={() => F(x.id)}
                />
              ))}
            </div>
          </section>
        )}
        {["Movies", "Watchlist"].includes(page) && (
          <>
            <div className="line">
              <h2>{page === "Movies" ? "Now showing" : "Watchlist"}</h2>
              <div className="tools">
                <input
                  placeholder="Search movies…"
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
                {field("All genres", genre, G)}
                {field("All languages", lang, A)}
              </div>
            </div>
            <div className="films">
              {filtered.map((x) => (
                <article key={x.id}>
                  <button
                    className="poster"
                    aria-label={"Book " + x.title}
                    style={{ backgroundImage: art(x) }}
                    onClick={() => open(x.id)}
                  >
                    {!x.art && <span>{x.title}</span>}
                  </button>
                  <button
                    className="heart"
                    aria-label={"Save " + x.title}
                    onClick={() => save(x.id)}
                  >
                    {saved(x.id) ? "♥" : "♡"}
                  </button>
                  <button className="title" onClick={() => open(x.id)}>
                    {x.title}
                  </button>
                  <p>
                    {x.genre} · {x.language}
                  </p>
                </article>
              ))}
            </div>
            {!filtered.length && (
              <p>
                No movies here yet. Try another filter or save a film from
                Movies.
              </p>
            )}
          </>
        )}
        {page === "Sign in" && (
          <section className="box narrow">
            <h2>{register ? "Create account" : "Welcome back"}</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(
                  {
                    type: register ? "register" : "login",
                    ...Object.fromEntries(new FormData(e.target)),
                  },
                  (data) => go(data.me.admin ? "Admin" : "Movies"),
                );
              }}
            >
              {register && <input required placeholder="Name" name="name" />}
              <input required type="email" name="email" placeholder="Email" />
              <input
                required
                type="password"
                minLength="8"
                name="password"
                placeholder="Password (8+ characters)"
              />
              <button className="primary">
                {register ? "Register" : "Sign in"}
              </button>
            </form>
            <button onClick={() => R(!register)}>
              {register ? "Already registered? Sign in" : "Create account"}
            </button>
          </section>
        )}
        {page === "Show" && m && (
          <>
            <button onClick={() => go("Movies")}>← All movies</button>
            <section
              className="hero detail"
              style={{ backgroundImage: art(m, true) }}
            >
              <div className="copy">
                <small>
                  {m.year}　{m.genre}
                </small>
                <h2>{m.title}</h2>
                <p>
                  {m.story} · {m.minutes} min · {m.language}
                </p>
                {m.cast && <div>{m.cast}</div>}
              </div>
            </section>
            <div className="row g-4">
              <div className="col-lg-5">
                <section className="box">
                  <h3>Select a show</h3>
                  {Array.from(
                    new Set(
                      shows
                        .filter((x) => x.movie === mid && x.date >= day())
                        .map((x) => x.date),
                    ),
                  )
                    .sort()
                    .map((v) => (
                      <div key={v}>
                        <h4>{date(v)}</h4>
                        {d.theatres.map((t) => {
                          const options = shows.filter(
                            (x) =>
                              x.movie === mid &&
                              x.date === v &&
                              x.theatre === t,
                          );
                          return options.length ? (
                            <div key={t}>
                              <p>{t}</p>
                              {options.map((x) => (
                                <button
                                  key={x.id}
                                  disabled={!!hold}
                                  className={s === x ? "primary" : "outline"}
                                  onClick={() => {
                                    S(x.id);
                                    L([]);
                                    setTimeout(
                                      () =>
                                        document
                                          .querySelector("#seating")
                                          ?.scrollIntoView({
                                            block: "nearest",
                                          }),
                                      0,
                                    );
                                  }}
                                >
                                  {x.time} · ₹{x.price} · S{x.screen}
                                </button>
                              ))}
                            </div>
                          ) : null;
                        })}
                      </div>
                    ))}
                  {!shows.some((x) => x.movie === mid && x.date >= day()) && (
                    <p>No shows scheduled.</p>
                  )}
                </section>
              </div>
              <div className="col-lg-7">
                <section className="box" id="seating">
                  {!s ? (
                    <h3>Choose a showtime to see available seats</h3>
                  ) : (
                    <>
                      <h3>
                        {s.theatre} · Screen {s.screen}
                      </h3>
                      <p>
                        {date(s.date)} · {s.time} · ₹{s.price} per seat
                      </p>
                      <div className="screen">SCREEN</div>
                      <div className="seats">
                        {seats.map((x) => (
                          <button
                            key={x}
                            disabled={used.includes(x) || !!hold}
                            className={
                              (hold?.seats || list).includes(x)
                                ? "chosen"
                                : used.includes(x)
                                  ? "taken"
                                  : ""
                            }
                            onClick={() =>
                              L(
                                list.includes(x)
                                  ? list.filter((v) => v !== x)
                                  : [...list, x],
                              )
                            }
                          >
                            {x}
                          </button>
                        ))}
                      </div>
                      <p>
                        □ Available　 <em>■ Selected</em>　 ■ Taken
                      </p>
                      {hold ? (
                        <>
                          <h3>
                            {hold.seats.join(", ")} · ₹
                            {hold.seats.length * s.price}
                          </h3>
                          <p>
                            Reserved for {Math.ceil((hold.end - now) / 1000)}s ·
                            Simulated payment only
                          </p>
                          {["UPI", "Card"].map((method) => (
                            <button
                              key={method}
                              className="primary"
                              onClick={() =>
                                run(
                                  {
                                    type: "pay",
                                    id: hold.id,
                                    show: s.id,
                                    method,
                                  },
                                  () => go("My tickets"),
                                )
                              }
                            >
                              Pay by {method}
                            </button>
                          ))}
                          <button onClick={() => run({ type: "release" })}>
                            Release seats
                          </button>
                        </>
                      ) : (
                        <button
                          className="primary"
                          disabled={!list.length || list.length > 10}
                          onClick={() =>
                            guard(() =>
                              run({ type: "hold", show: s.id, seats: list }),
                            )
                          }
                        >
                          Reserve seats · ₹{list.length * s.price}
                        </button>
                      )}
                    </>
                  )}
                </section>
                <section className="box">
                  <h3>Audience reviews</h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = e.target;
                      guard(() =>
                        run(
                          {
                            type: "review",
                            movie: mid,
                            rating: +f.rating.value,
                            comment: f.comment.value,
                          },
                          () => f.reset(),
                        ),
                      );
                    }}
                  >
                    <select name="rating">
                      {[5, 4, 3, 2, 1].map((i) => (
                        <option key={i} value={i}>
                          {i} stars
                        </option>
                      ))}
                    </select>
                    <input
                      name="comment"
                      required
                      maxLength={300}
                      placeholder="Write a review"
                    />
                    <button className="outline">Post review</button>
                  </form>
                  {reviews
                    .filter((r) => r.movie === mid)
                    .map((r) => (
                      <p key={r.id}>
                        {r.name} · {r.rating} ★　{r.comment}
                      </p>
                    ))}
                </section>
              </div>
            </div>
          </>
        )}
        {page === "My tickets" && (
          <>
            <h2>My tickets</h2>
            {!d.bookings.some(mine) && <p>You have no tickets yet.</p>}
            {d.bookings.filter(mine).map((b) => {
              const x = shows.find((v) => v.id === b.show);
              return (
                <section className="box ticket" key={b.id}>
                  <small>
                    {b.cancelled
                      ? "CANCELLED · SIMULATED REFUND"
                      : "✓ BOOKING CONFIRMED"}
                  </small>
                  <h2>
                    {b.originalTitle ||
                      movies.find((v) => v.id === x.movie).title}
                  </h2>
                  <p>
                    {x.theatre} · Screen {x.screen} · {date(x.date)} · {x.time}
                  </p>
                  <h3>
                    Seats {b.seats.join(", ")} · ₹{b.total}
                  </h3>
                  <p>
                    Demo {b.method} · Receipt {b.id.slice(0, 8).toUpperCase()}
                  </p>
                  {!b.cancelled && (
                    <>
                      <button
                        className="primary"
                        onClick={() => window.print()}
                      >
                        Print / Save PDF
                      </button>
                      <button
                        onClick={() =>
                          confirm("Cancel this ticket?") &&
                          run({ type: "cancel", id: b.id })
                        }
                      >
                        Cancel ticket
                      </button>
                    </>
                  )}
                </section>
              );
            })}
          </>
        )}
        {page === "Admin" && me?.admin && <Admin d={d} run={run} />}
        <footer>
          IMovies　 /　{" "}
          {demo
            ? "Browser demo · Sample data saved on this device"
            : "Cinema booking project"}
          　 /　 Simulated payments
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
