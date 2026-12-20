import React, { useState } from "react";
import { day } from "./shared";
export default function Admin({ d, run }) {
  const [edit, set] = useState(null),
    [notice, N] = useState("");
  const active = d.bookings.filter((x) => !x.cancelled);
  function submit(type) {
    return (e) => {
      e.preventDefault();
      const f = e.target,
        a = Object.fromEntries(new FormData(f));
      for (const k of ["movie", "price", "minutes", "screen"])
        if (k in a) a[k] = Number(a[k]);
      if (type === "film" && edit) a.movie = edit.id;
      run({ type, ...a }, () => {
        N("Saved " + type + " successfully");
        f.reset();
        set(null);
        setTimeout(() => N(""), 3000);
      });
    };
  }
  return (
    <>
      <h2>Admin dashboard</h2>
      <p>
        {d.movies.length} films　 /　 {active.length} bookings　 /　 ₹
        {active.reduce((n, x) => n + x.total, 0)} simulated revenue
      </p>
      {notice && <aside>{notice}</aside>}
      <div className="row g-3">
        <div className="col-lg-4">
          <section className="box" id="film">
            <h3>{edit ? "Edit" : "Add"} movie</h3>
            <form key={edit?.id ?? "new"} onSubmit={submit("film")}>
              {["title", "genre", "language", "minutes", "story"].map((x) => (
                <input
                  key={x}
                  name={x}
                  required
                  type={x === "minutes" ? "number" : "text"}
                  placeholder={x}
                  defaultValue={edit?.[x]}
                />
              ))}
              <button className="primary">Save movie</button>
            </form>
            {edit && <button onClick={() => set(null)}>Cancel edit</button>}
          </section>
        </div>
        <div className="col-lg-4">
          <section className="box">
            <h3>Add show</h3>
            <form onSubmit={submit("show")}>
              <select required name="movie">
                {d.movies.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                  </option>
                ))}
              </select>
              <select name="theatre">
                {d.theatres.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <input
                required
                name="date"
                type="date"
                min={day()}
                defaultValue={day(1)}
              />
              <input required name="time" type="time" />
              <input
                required
                type="number"
                min="1"
                name="screen"
                placeholder="Screen number"
              />
              <input
                required
                type="number"
                min="1"
                name="price"
                placeholder="Price ₹"
              />
              <button className="primary">Add show</button>
            </form>
          </section>
        </div>
        <div className="col-lg-4">
          <section className="box">
            <h3>Add theatre</h3>
            <form onSubmit={submit("theatre")}>
              <input required name="name" placeholder="Cinema, city" />
              <button className="primary">Add theatre</button>
            </form>
            {d.theatres.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </section>
        </div>
      </div>
      <section className="box">
        <h3>Movies</h3>
        {d.movies.map((x) => (
          <div className="record" key={x.id}>
            {x.title}
            <div>
              <button
                onClick={() => {
                  set(x);
                  document.getElementById("film").scrollIntoView();
                }}
              >
                Edit
              </button>
              <button
                onClick={() =>
                  confirm("Remove movie and shows?") &&
                  run({ type: "remove", movie: x.id })
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </section>
      <section className="box">
        <h3>Bookings</h3>
        {d.bookings.map((b) => (
          <div className="record" key={b.id}>
            {b.user} ·{" "}
            {b.originalTitle ||
              d.movies.find(
                (m) => m.id === d.shows.find((s) => s.id === b.show).movie,
              ).title}{" "}
            · {b.seats.join(", ")} · ₹{b.total} · {b.method}
            {b.cancelled ? (
              " · Cancelled"
            ) : (
              <button onClick={() => run({ type: "cancel", id: b.id })}>
                Cancel booking
              </button>
            )}
          </div>
        ))}
        <h3>Reviews</h3>
        {d.reviews.map((x) => (
          <div key={x.id}>
            {x.comment}
            <button onClick={() => run({ type: "moderate", id: x.id })}>
              Remove review
            </button>
          </div>
        ))}
        <h3>Registered customers</h3>
        {d.users
          .filter((x) => !x.admin)
          .map((x) => (
            <div key={x.email}>
              {x.email}
              <button onClick={() => run({ type: "toggle", email: x.email })}>
                {x.blocked ? "Activate" : "Suspend"}
              </button>
            </div>
          ))}
      </section>
    </>
  );
}
