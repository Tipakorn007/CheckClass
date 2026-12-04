import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { validPassword } from "./password.js";

async function main() {
  const { DATABASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!DATABASE_URL || !ADMIN_USERNAME || !ADMIN_NAME || !ADMIN_PASSWORD || !validPassword(ADMIN_PASSWORD)) {
    throw new Error("Set DATABASE_URL, ADMIN_USERNAME, ADMIN_NAME and ADMIN_PASSWORD (8 characters minimum, 72 bytes maximum).");
  }
  if (!/^[a-z0-9._-]{3,80}$/.test(ADMIN_USERNAME.trim().toLowerCase()) || !ADMIN_NAME.trim() || ADMIN_NAME.trim().length > 150) {
    throw new Error("Invalid administrator username, name, or password length.");
  }
  const pool = new Pool({ connectionString: DATABASE_URL });
  try {
    await pool.query(await readFile(resolve("schema.sql"), "utf8"));
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await pool.query(
      "INSERT INTO checkclass.users (username, name, password_hash, role) VALUES ($1, $2, $3, 'admin')",
      [ADMIN_USERNAME.trim().toLowerCase(), ADMIN_NAME.trim(), hash]
    );
    console.log("Database initialized and administrator created.");
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("Setup failed:", error);
  process.exitCode = 1;
});
