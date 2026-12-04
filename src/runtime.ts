import { Pool } from "pg";
import { createApp } from "./app.js";

const { DATABASE_URL, SESSION_SECRET, NODE_ENV, TRUST_PROXY } = process.env;
if (!DATABASE_URL || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error("DATABASE_URL and SESSION_SECRET (at least 32 characters) are required.");
}
const pool = new Pool({ connectionString: DATABASE_URL, max: 3, idleTimeoutMillis: 10000 });

export default createApp(pool, {
  secret: SESSION_SECRET,
  secure: NODE_ENV === "production",
  trustProxy: TRUST_PROXY === "1"
});
