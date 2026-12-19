export const seats = Array.from("ABCDEF").flatMap((r) =>
  Array.from({ length: 10 }, (_, i) => r + (i + 1)),
);
export function day(n = 0) {
  return new Date(Date.now() + n * 86400000 + 19800000)
    .toISOString()
    .slice(0, 10);
}
export function seed() {
  const movies = [
    [
      "White Horizon",
      "Adventure",
      "English",
      138,
      "Two climbers race a gathering storm to find the last signal from a missing expedition.",
    ],
    [
      "After Midnight",
      "Thriller",
      "Hindi",
      118,
      "A single phone call pulls a taxi driver into a chase across the city.",
    ],
    [
      "Lake House",
      "Drama",
      "English",
      105,
      "Two estranged sisters return to the lake where their childhood ended.",
    ],
    [
      "Safar",
      "Romance",
      "Hindi",
      127,
      "Two strangers take the long way home and find a reason to stay.",
    ],
    [
      "Orbit 9",
      "Sci-Fi",
      "English",
      146,
      "An astronaut wakes to a message from a future Earth.",
    ],
    [
      "The Valley",
      "Mystery",
      "Tamil",
      122,
      "A reporter retraces a vanished village through a collection of old tapes.",
    ],
  ].map(([title, genre, language, minutes, story], id) => ({
    id,
    title,
    genre,
    language,
    minutes,
    story,
    art: id,
  }));
  const theatres = ["Nova Cinemas, Greater Noida", "Skyline, Noida"];
  const shows = movies.flatMap((m) =>
    [1, 2, 3].flatMap((n) =>
      ["11:00", "14:30", "18:00", "21:30"].map((time, j) => ({
        id: crypto.randomUUID(),
        movie: m.id,
        date: day(n),
        time,
        theatre: theatres[j % 2],
        price: 180 + j * 30,
        screen: m.id + 1,
      })),
    ),
  );
  return {
    movies,
    theatres,
    shows,
    bookings: [],
    holds: [],
    reviews: [],
    favorites: [],
    users: [],
  };
}
export function check(ok, msg = "Invalid request") {
  if (!ok) throw Error(msg);
}
export function busy(d, id) {
  return d.bookings
    .filter((b) => b.show === id && !b.cancelled)
    .flatMap((b) => b.seats);
}
export function act(d, u, a) {
  const { type, show, seats: list, movie } = a,
    now = Date.now(),
    user = u.email;
  const m = d.movies.find((v) => v.id === movie),
    s = d.shows.find((v) => v.id === show);
  const text = (k) => {
    check(typeof a[k] === "string" && a[k].trim() && a[k].length <= 300);
    return a[k].trim();
  };
  d.holds = d.holds.filter((h) => h.end > now);
  if (type === "hold") {
    check(
      s &&
        s.date >= day() &&
        Array.isArray(list) &&
        list.length &&
        list.length <= 10 &&
        new Set(list).size === list.length,
    );
    const used = busy(d, show).concat(
      d.holds
        .filter((h) => h.show === show && h.user !== user)
        .flatMap((h) => h.seats),
    );
    check(
      list.every((x) => seats.includes(x) && !used.includes(x)),
      "Seat unavailable. Choose again.",
    );
    d.holds = d.holds.filter((h) => h.user !== user);
    d.holds.push({
      id: crypto.randomUUID(),
      show,
      seats: list,
      user,
      end: now + 120000,
    });
  } else if (type === "release")
    d.holds = d.holds.filter((h) => h.user !== user);
  else if (type === "pay") {
    let h = d.holds.find(
      (h) => h.user === user && h.show === show && h.id === a.id,
    );
    check(
      h && s && ["Card", "UPI"].includes(a.method),
      "Hold expired. Choose seats again.",
    );
    d.bookings.unshift({
      ...h,
      id: crypto.randomUUID(),
      method: a.method,
      total: s.price * h.seats.length,
      created: now,
    });
    d.holds = d.holds.filter((v) => v !== h);
  } else if (type === "cancel") {
    const b = d.bookings.find((b) => b.id === a.id);
    check(b && (b.user === user || u.admin));
    b.cancelled = true;
  } else if (type === "save") {
    check(m);
    const f = d.favorites.find((x) => x.user === user && x.movie === movie);
    if (f) d.favorites.splice(d.favorites.indexOf(f), 1);
    else d.favorites.push({ movie, user });
  } else if (type === "review") {
    check(m && [1, 2, 3, 4, 5].includes(a.rating));
    d.reviews = d.reviews.filter((r) => r.user !== user || r.movie !== movie);
    d.reviews.unshift({
      movie,
      user,
      name: u.name,
      id: crypto.randomUUID(),
      rating: a.rating,
      comment: text("comment"),
    });
  } else {
    check(u.admin, "Admin only");
    switch (type) {
      case "film": {
        check(Number.isInteger(a.minutes) && a.minutes > 0 && a.minutes < 600);
        const item = {
          title: text("title"),
          genre: text("genre"),
          language: text("language"),
          minutes: a.minutes,
          story: text("story"),
        };
        if (m) Object.assign(m, item);
        else
          d.movies.push({ ...item, id: Date.now(), art: d.movies.length % 6 });
        break;
      }
      case "remove":
        check(
          !d.shows.some(
            (x) =>
              x.movie === movie &&
              (d.bookings.some((b) => b.show === x.id) ||
                d.holds.some((h) => h.show === x.id)),
          ),
          "Film has booking history or holds",
        );
        d.movies = d.movies.filter((x) => x.id !== movie);
        d.shows = d.shows.filter((x) => x.movie !== movie);
        break;
      case "theatre":
        check(!d.theatres.includes(text("name")));
        d.theatres.push(text("name"));
        break;
      case "show":
        check(
          m &&
            d.theatres.includes(a.theatre) &&
            /^\d{4}-\d\d-\d\d$/.test(a.date) &&
            a.date >= day() &&
            /^\d\d:\d\d$/.test(a.time) &&
            Number.isInteger(a.price) &&
            a.price > 0 &&
            Number.isInteger(a.screen) &&
            a.screen > 0,
        );
        check(
          !d.shows.some(
            (x) =>
              x.date === a.date &&
              x.time === a.time &&
              x.screen === a.screen &&
              x.theatre === a.theatre,
          ),
          "Screen already scheduled",
        );
        d.shows.push({
          id: crypto.randomUUID(),
          movie,
          date: a.date,
          time: a.time,
          price: a.price,
          theatre: a.theatre,
          screen: a.screen,
        });
        break;
      case "moderate":
        d.reviews = d.reviews.filter((r) => r.id !== a.id);
        break;
      case "toggle": {
        const x = d.users.find((v) => v.email === a.email && !v.admin);
        check(x);
        x.blocked = !x.blocked;
        break;
      }
      default:
        throw Error("Unknown action");
    }
  }
}
