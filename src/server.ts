import { Pool } from "pg";
import { createApp } from "./app.js";

const { DATABASE_URL, SESSION_SECRET, NODE_ENV, PORT, TRUST_PROXY } = process.env;
if (!DATABASE_URL || !SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error("DATABASE_URL and SESSION_SECRET (at least 32 characters) are required.");
}
const port = Number(PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT.");
const pool = new Pool({ connectionString: DATABASE_URL });
const app = createApp(pool, {
  secret: SESSION_SECRET,
  secure: NODE_ENV === "production",
  trustProxy: TRUST_PROXY === "1"
});
app.listen(port, () => console.log(`CheckClass listening on port ${port}`));
