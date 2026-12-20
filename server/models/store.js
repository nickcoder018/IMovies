import mongoose from "mongoose";
import fs from "node:fs";
import { seed, refreshCatalog } from "../../client/shared.js";
const file = process.env.DATA_FILE || "cinema.db";
const cloud = !!process.env.MONGO_URI;
const schema = new mongoose.Schema(
  {
    _id: String,
    rev: Number,
    catalogVersion: Number,
    users: Array,
    movies: Array,
    theatres: Array,
    shows: Array,
    bookings: Array,
    reviews: Array,
    holds: Array,
    favorites: Array,
  },
  { versionKey: false },
);
const Cinema = mongoose.model("Cinema", schema);
export async function init(admin) {
  const initial = { ...seed(), users: [admin], _id: "imovies", rev: 0 };
  if (cloud) {
    await mongoose.connect(process.env.MONGO_URI);
    await Cinema.updateOne(
      { _id: "imovies" },
      { $setOnInsert: initial },
      { upsert: true },
    );
  } else if (!fs.existsSync(file))
    fs.writeFileSync(file, JSON.stringify(initial));
  const current = await read();
  if (refreshCatalog(current) && !(await commit(current)))
    throw Error("Restart to refresh listings");
}
export async function read() {
  return cloud
    ? Cinema.findById("imovies").lean()
    : JSON.parse(fs.readFileSync(file));
}
export async function commit(d) {
  const rev = d.rev++;
  if (cloud)
    return (
      (await Cinema.replaceOne({ _id: d._id, rev }, d)).modifiedCount === 1
    );
  if (JSON.parse(fs.readFileSync(file)).rev !== rev) return false;
  fs.writeFileSync(file + ".tmp", JSON.stringify(d));
  fs.renameSync(file + ".tmp", file);
  return true;
}
