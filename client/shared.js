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
      "Interstellar",
      "Sci-Fi",
      169,
      2014,
      "interstellar",
      "Matthew McConaughey, Anne Hathaway, Jessica Chastain",
      "A pilot leaves his children behind to search for a future home for humanity beyond a wormhole.",
    ],
    [
      "Avengers: Doomsday",
      "Action",
      152,
      2026,
      "doomsday",
      "Robert Downey Jr., Chris Hemsworth, Pedro Pascal",
      "Heroes from different worlds join forces as Doctor Doom threatens their universes.",
    ],
    [
      "The Hunger Games",
      "Adventure",
      142,
      2012,
      "hunger",
      "Jennifer Lawrence, Josh Hutcherson, Liam Hemsworth",
      "Katniss volunteers in her sister’s place for a televised fight for survival in Panem.",
    ],
    [
      "Tenet",
      "Sci-Fi",
      150,
      2020,
      "tenet",
      "John David Washington, Robert Pattinson, Elizabeth Debicki",
      "An agent follows a trail of objects moving backwards in time to prevent a global catastrophe.",
    ],
    [
      "The Green Mile",
      "Drama",
      189,
      1999,
      "mile",
      "Tom Hanks, Michael Clarke Duncan, David Morse",
      "A prison guard’s beliefs are shaken by a gentle inmate with an extraordinary gift.",
    ],
    [
      "Dead Poets Society",
      "Drama",
      129,
      1989,
      "poets",
      "Robin Williams, Ethan Hawke, Robert Sean Leonard",
      "An English teacher invites his students to challenge convention and find their voices through poetry.",
    ],
    [
      "The Hunger Games: Catching Fire",
      "Adventure",
      146,
      2013,
      "fire",
      "Jennifer Lawrence, Josh Hutcherson, Sam Claflin",
      "As rebellion spreads through Panem, Katniss and Peeta face an arena filled with past champions.",
    ],
    [
      "The Hunger Games: Sunrise on the Reaping",
      "Adventure",
      159,
      2026,
      "sunrise",
      "Joseph Zada, Whitney Peak, McKenna Grace",
      "Young Haymitch Abernathy is drawn into the fiftieth Hunger Games, where twice as many tributes enter the arena.",
    ],
    [
      "Gangs of Wasseypur – Part 1",
      "Crime",
      160,
      2012,
      "wasseypur",
      "Manoj Bajpayee, Richa Chadha, Tigmanshu Dhulia",
      "Sardar Khan sets out to avenge his father, drawing two families into a bitter feud in the coalfields of Dhanbad.",
      "Hindi",
    ],
    [
      "3 Idiots",
      "Comedy",
      171,
      2009,
      "idiots",
      "Aamir Khan, R. Madhavan, Sharman Joshi",
      "Two friends search for the engineering classmate who taught them to question what success really means.",
      "Hindi",
    ],
    [
      "Memories of Murder",
      "Thriller",
      131,
      2003,
      "memories",
      "Song Kang-ho, Kim Sang-kyung, Kim Roe-ha",
      "A rural detective and a visiting investigator clash over how to solve a series of murders in South Korea.",
      "Korean",
    ],
    [
      "Coco",
      "Animation",
      105,
      2017,
      "coco",
      "Anthony Gonzalez, Gael García Bernal, Benjamin Bratt",
      "A young musician journeys through the Land of the Dead to uncover why his family gave up music.",
      "English",
    ],
    [
      "Gangs of Wasseypur – Part 2",
      "Crime",
      160,
      2012,
      "wasseypur2",
      "Nawazuddin Siddiqui, Huma Qureshi, Richa Chadha",
      "Faizal Khan takes over the family business as the fight for control of Wasseypur enters a new generation.",
      "Hindi",
    ],
    [
      "Baththa",
      "Drama",
      159,
      2026,
      "baththa",
      "Vijay Sethupathi, Sai Prithviraj, Lijomol Jose",
      "In 1980s Madras, a schoolboy accidentally locks a gangster inside his school and discovers an unlikely friend.",
      "Tamil",
    ],
  ].map(
    (
      [title, genre, minutes, year, art, cast, story, language = "English"],
      id,
    ) => ({
      id,
      title,
      genre,
      minutes,
      year,
      art,
      cast,
      story,
      language,
    }),
  );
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
    catalogVersion: 4,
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
// Migrate sample data once. Keep receipts attached to their original screenings.
export function refreshCatalog(d) {
  const fresh = seed();
  const booked = new Set(d.bookings.map((b) => b.show));
  let changed = false;
  if ([2, 3].includes(d.catalogVersion)) {
    // Add new releases without overwriting edits or reintroducing deleted films.
    for (const movie of fresh.movies.slice(d.catalogVersion === 2 ? 8 : 12)) {
      if (!d.movies.some((m) => m.id === movie.id)) d.movies.push(movie);
    }
    d.catalogVersion = 4;
    changed = true;
  } else if (d.catalogVersion !== 4) {
    for (const b of d.bookings) {
      const show = d.shows.find((s) => s.id === b.show);
      b.originalTitle =
        d.movies.find((m) => m.id === show?.movie)?.title ||
        "Previous screening";
    }
    d.movies = fresh.movies;
    d.shows = d.shows
      .filter((s) => booked.has(s.id))
      .map((s) => ({ ...s, movie: -1 }));
    d.favorites = [];
    d.reviews = [];
    d.holds = [];
    d.catalogVersion = 4;
    changed = true;
  }
  for (const m of d.movies) {
    if (!m.art || d.shows.some((s) => s.movie === m.id && s.date >= day()))
      continue;
    d.shows.push(...fresh.shows.filter((s) => s.movie === m.id));
    changed = true;
  }
  return changed;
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
        else d.movies.push({ ...item, id: Date.now(), art: null });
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
