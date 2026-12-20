import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { act, seed } from "./client/shared.js";
test("Expired holds cannot be paid", () => {
  const d = seed(),
    u = { email: "guest" },
    show = d.shows[0].id;
  act(d, u, { type: "hold", show, seats: ["F2"] });
  d.holds[0].end = 0;
  assert.throws(
    () => act(d, u, { type: "pay", show, id: d.holds[0].id, method: "UPI" }),
    /expired/,
  );
});
test("API registration, concurrent holds, payment, cancellation, access control and admin", async (t) => {
  const file = "test-" + crypto.randomUUID() + ".db";
  const p = spawn(process.execPath, ["server/index.js"], {
    env: {
      ...process.env,
      PORT: "18987",
      DATA_FILE: file,
      ADMIN_PASSWORD: "Testpass123",
      MONGO_URI: process.env.TEST_MONGO_URI || "",
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  t.after(() => {
    p.kill();
    rmSync(file, { force: true });
  });
  await new Promise((ok, no) => {
    p.stdout.on("data", (b) => {
      if (b.toString().includes("localhost")) ok();
    });
    p.on("exit", () => no(Error("Server exited")));
  });
  const send = async (a, token) =>
    (
      await fetch("http://127.0.0.1:18987/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify(a),
      })
    ).json();
  const register = (name) =>
    send({
      type: "register",
      name,
      email: name + "@test.com",
      password: "Testpass123",
    });
  const u = await register("one"),
    v = await register("two");
  assert(u.token && v.token);
  const hold = { type: "hold", show: u.shows[0].id, seats: ["B1", "B2"] };
  const result = await Promise.all([send(hold, u.token), send(hold, v.token)]);
  assert.equal(result.filter((x) => x.error).length, 1);
  const [winner, other] = result[0].error ? [v, u] : [u, v];
  const id = result.find((x) => !x.error).holds[0].id;
  const pay = { type: "pay", show: hold.show, id, method: "Card" };
  const b = await send(pay, winner.token);
  assert.equal(b.bookings[0].total, 360);
  assert((await send(pay, winner.token)).error);
  assert((await send(hold, other.token)).error);
  const cancel = { type: "cancel", id: b.bookings[0].id };
  assert((await send(cancel, other.token)).error);
  assert((await send(cancel, winner.token)).bookings[0].cancelled);
  assert((await send(hold, other.token)).holds[0].mine);
  const a = { type: "theatre", name: "Test multiplex" };
  assert((await send(a, u.token)).error);
  const admin = await send({
    type: "login",
    email: "admin@imovies.test",
    password: "Testpass123",
  });
  assert((await send(a, admin.token)).theatres.includes(a.name));
  assert(!JSON.stringify(admin).includes('"hash"'));
});

test("All catalog films have posters, banners and bookable screenings", async () => {
  const { existsSync } = await import("node:fs");
  const d = seed();
  assert.equal(d.movies.length, 14);
  const u = { email: "guest" };
  for (const movie of d.movies) {
    for (const suffix of [".jpg", "-wide.jpg"])
      assert(existsSync("client/public/" + movie.art + suffix));
    const shows = d.shows.filter((s) => s.movie === movie.id);
    assert.equal(shows.length, 12);
    const show = shows[0].id;
    act(d, u, { type: "hold", show, seats: ["C5", "C6"] });
    act(d, u, { type: "pay", method: "UPI", show, id: d.holds[0].id });
  }
  assert.equal(d.bookings.length, 14);
  const { refreshCatalog } = await import("./client/shared.js");
  d.movies[0].title = "Old title";
  delete d.catalogVersion;
  assert(refreshCatalog(d));
  assert.equal(d.bookings.at(-1).originalTitle, "Old title");
  assert.equal(d.movies[0].title, "Interstellar");
  assert(!refreshCatalog(d));
});

test("Catalog upgrade preserves bookings, saved films and custom listings", async () => {
  const { refreshCatalog } = await import("./client/shared.js");
  const d = seed();
  d.catalogVersion = 2;
  d.movies = d.movies.slice(0, 8);
  d.movies[0].title = "Edited";
  d.shows = d.shows.filter((s) => s.movie < 8);
  const u = { email: "customer" },
    show = d.shows[0].id;
  act(d, u, { type: "save", movie: 0 });
  act(d, u, { type: "hold", show, seats: ["C3"] });
  act(d, u, { type: "pay", method: "UPI", show, id: d.holds[0].id });
  assert(refreshCatalog(d));
  assert.equal(d.movies[0].title, "Edited");
  assert.equal(d.favorites.length, 1);
  assert.equal(d.bookings[0].show, show);
  assert.equal(d.shows.length, seed().shows.length);
  assert(!refreshCatalog(d));
});
test("Interim catalog gets Part 2 and Baththa once", async () => {
  const { refreshCatalog } = await import("./client/shared.js");
  const d = seed();
  d.catalogVersion = 3;
  d.movies = d.movies.slice(0, 12);
  d.shows = d.shows.filter((s) => s.movie < 12);
  assert(refreshCatalog(d));
  assert.equal(d.movies.length, 14);
  assert.equal(d.movies.at(-1).title, "Baththa");
  assert.equal(d.shows.length, 168);
  assert(!refreshCatalog(d));
});
