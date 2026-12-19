import "dotenv/config";
import express from "express";
import bcrypt from "bcryptjs";
import routes from "./routes/api.js";
import { init } from "./models/store.js";
await init({
  email: "admin@imovies.test",
  name: "Manager",
  admin: true,
  hash: await bcrypt.hash(process.env.ADMIN_PASSWORD || "Showtime24", 10),
});
const app = express();
app.use(express.json({ limit: "16kb" }));
app.use("/api", routes);
app.use(express.static("dist"));
const port = process.env.PORT || 8000;
import { execFile } from "node:child_process";
app.listen(port, "127.0.0.1", () => {
  console.log("Open http://localhost:" + port);
  if (
    process.env.OPEN_BROWSER === "1" &&
    process.platform === "win32" &&
    /^\d+$/.test(String(port))
  )
    execFile("explorer.exe", ["http://localhost:" + port], () => {});
});
