import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { read, commit } from "../models/store.js";
import { act, check } from "../../client/shared.js";
const key = process.env.JWT_SECRET || crypto.randomUUID();
const profile = ({ email, name, admin, blocked }) => ({
  email,
  name,
  admin,
  blocked,
});
export async function api(req, res) {
  try {
    const a = req.body || {},
      d = await read();
    let u, token;
    if (["login", "register"].includes(a.type)) {
      const email = String(a.email).trim().toLowerCase();
      check(
        /^\S+@\S+\.\S+$/.test(email) &&
          email.length < 100 &&
          typeof a.password === "string" &&
          a.password.length >= 8 &&
          a.password.length <= 72,
        "Enter a valid email and 8–72 character password",
      );
      u = d.users.find((x) => x.email === email);
      if (a.type === "register") {
        check(!u && a.name?.trim(), "Email taken or missing name");
        u = {
          email,
          name: a.name.trim().slice(0, 40),
          hash: await bcrypt.hash(a.password, 10),
          admin: false,
        };
        d.users.push(u);
        check(await commit(d), "Please retry registration");
      } else
        check(u && (await bcrypt.compare(a.password, u.hash)), "Invalid login");
      token = jwt.sign({ email }, key, { expiresIn: "3h" });
    } else if (req.headers.authorization) {
      try {
        const { email } = jwt.verify(req.headers.authorization.slice(7), key);
        u = d.users.find((x) => x.email === email);
      } catch {}
    }
    if (u?.blocked) u = null;
    if (!u && (a.type || req.headers.authorization))
      return res
        .status(401)
        .json({ error: "Please sign in with an active account" });
    if (a.type && !token) {
      act(d, u, a);
      check(await commit(d), "Availability changed. Please try again.");
    }
    const mine = (x) => x.user === u?.email;
    res.json({
      token,
      me: u && profile(u),
      movies: d.movies,
      shows: d.shows,
      theatres: d.theatres,
      users: u?.admin ? d.users.map(profile) : [],
      favorites: d.favorites.filter(mine),
      reviews: d.reviews.map(({ user, ...r }) => r),
      bookings: d.bookings.filter((b) => mine(b) || u?.admin),
      taken: d.bookings
        .filter((b) => !b.cancelled)
        .map(({ show, seats }) => ({ show, seats })),
      holds: d.holds
        .filter((h) => h.end > Date.now())
        .map((h) =>
          mine(h)
            ? { ...h, mine: true }
            : { show: h.show, seats: h.seats, end: h.end },
        ),
    });
  } catch (e) {
    res
      .status(400)
      .json({ error: e.name === "Error" ? e.message : "Request failed" });
  }
}
