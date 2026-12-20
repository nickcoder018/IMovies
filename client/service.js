import { seed, act, refreshCatalog } from "./shared.js";
export const demo = import.meta.env.VITE_DEMO === "yes";
const key = "imovies-v1";
export async function request(a) {
  if (a?.type === "logout") {
    sessionStorage.removeItem("session");
    a = null;
  }
  const token = sessionStorage.getItem("session");
  if (!demo) {
    const r = await fetch("/api", {
      method: a ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: a ? JSON.stringify(a) : undefined,
    });
    const result = await r.json();
    if (r.status === 401) sessionStorage.removeItem("session");
    if (result.error) throw Error(result.error);
    if (result.token) sessionStorage.setItem("session", result.token);
    return result;
  }
  const d = JSON.parse(localStorage.getItem(key)) || seed();
  if (refreshCatalog(d)) localStorage.setItem(key, JSON.stringify(d));
  const people = [
    { email: "guest", name: "Guest" },
    { email: "manager", name: "Manager", admin: true },
  ];
  let me =
    people.find((p) => p.email === (a?.type === "switch" ? a.who : token)) ||
    people[0];
  if (a?.type === "switch") sessionStorage.setItem("session", me.email);
  else if (a) act(d, me, a);
  if (a || !localStorage.getItem(key))
    localStorage.setItem(key, JSON.stringify(d));
  return {
    ...d,
    me,
    taken: d.bookings.filter((x) => !x.cancelled),
    holds: d.holds.map((h) => ({ ...h, mine: h.user === me.email })),
    favorites: d.favorites.filter((x) => x.user === me.email),
  };
}
