import express from "express";
import { api } from "../controllers/api.js";
const routes = express.Router();
routes.get("/", api);
routes.post("/", api);
export default routes;
