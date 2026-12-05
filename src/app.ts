import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import connectPgSimple from "connect-pg-simple";
import express, { type NextFunction, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import session from "express-session";
import helmet from "helmet";
import type { Pool } from "pg";
import { validPassword } from "./password.js";

type User = { id: number; name: string; role: "admin" | "teacher" };
declare module "express-session" {
  interface SessionData {
    user?: User;
    csrf?: string;
    notice?: { message: string; path: string };
  }
}

type Options = { secret: string; secure: boolean; trustProxy: boolean; store?: session.Store };
const statuses = ["present", "absent", "late", "leave"] as const;
const labels: Record<string, string> = { present: "มา", absent: "ขาด", late: "สาย", leave: "ลา" };

function text(value: unknown, max = 150): string {
  return typeof value === "string" && value.trim().length <= max ? value.trim() : "";
}
function id(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed <= 2147483647 ? parsed : null;
}
function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value && value >= "1900-01-01";
}
function csvCell(value: unknown): string {
  let cell = String(value ?? "");
  if (/^[\s]*[=+\-@\t\r]/.test(cell)) cell = `'${cell}`;
  return `"${cell.replace(/"/g, '""')}"`;
}

export function createApp(pool: Pool, options: Options) {
  const app = express();
  const dummyHash = bcrypt.hashSync(randomBytes(32).toString("hex"), 12);
  if (options.trustProxy) app.set("trust proxy", 1);
  app.set("view engine", "ejs");
  app.set("views", resolve("views"));
  app.disable("x-powered-by");
  app.use(helmet({ contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"],
    // IBM Plex Sans Thai is served from Google Fonts.
    styleSrc: ["'self'", "https://fonts.googleapis.com"],
    fontSrc: ["'self'", "https://fonts.gstatic.com"]
  } } }));
  app.use("/static", express.static(resolve("public", "static"), { maxAge: "1h" }));
  app.use(express.urlencoded({ extended: false, limit: "256kb" }));
  app.use((req, res, next) => {
    res.locals.user = undefined;
    res.locals.csrf = "";
    res.locals.labels = labels;
    res.locals.currentPath = req.path;
    res.locals.notice = undefined;
    res.set("Cache-Control", "no-store");
    next();
  });
  const PgStore = connectPgSimple(session);
  app.use(session({
    store: options.store ?? new PgStore({ pool, schemaName: "checkclass" }),
    secret: options.secret,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: options.secure, maxAge: 8 * 60 * 60 * 1000 }
  }));
  app.use((req, res, next) => {
    if (req.method === "GET" && req.path === "/login" && !req.session.user) {
      const requestSecure = req.secure;
      const forwardedHttps = req.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https";
      res.on("finish", () => {
        if (!res.getHeader("set-cookie")) {
          console.error("Login session cookie missing", {
            secureCookies: options.secure,
            trustProxy: options.trustProxy,
            requestSecure,
            forwardedHttps
          });
        }
      });
    }
    next();
  });
  app.use((req, res, next) => {
    if (!req.session.csrf) req.session.csrf = randomBytes(32).toString("hex");
    res.locals.csrf = req.session.csrf;
    res.locals.user = req.session.user;
    if (req.method === "GET" && req.session.notice?.path === req.path) {
      res.locals.notice = req.session.notice.message;
      delete req.session.notice;
    }
    next();
  });
  app.use((req, res, next) => {
    if (req.method !== "POST") return next();
    const token = typeof req.body?._csrf === "string" ? req.body._csrf : "";
    const expected = req.session.csrf ?? "";
    if (!/^[a-f0-9]{64}$/.test(token) || token.length !== expected.length || !timingSafeEqual(Buffer.from(token), Buffer.from(expected))) {
      return res.status(403).render("error", { message: "เซสชันหมดอายุหรือคำขอไม่ถูกต้อง กรุณาลองใหม่" });
    }
    next();
  });
  const requireUser = (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.user) return res.redirect("/login");
    next();
  };
  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.session.user?.role !== "admin") return res.status(403).render("error", { message: "คุณไม่มีสิทธิ์เข้าถึงหน้านี้" });
    next();
  };
  const bad = (res: Response, message: string) => res.status(400).render("error", { message });
  async function courseFor(req: Request) {
    const courseId = id(req.params.id);
    if (!courseId) return null;
    const result = await pool.query(
      `SELECT c.*, g.name AS group_name, u.name AS teacher_name
       FROM checkclass.courses c JOIN checkclass.groups g ON g.id = c.group_id JOIN checkclass.users u ON u.id = c.teacher_id
       WHERE c.id = $1 AND ($2 = 'admin' OR c.teacher_id = $3)`,
      [courseId, req.session.user?.role, req.session.user?.id]
    );
    return result.rows[0] ?? null;
  }

  app.get("/login", (req, res) => {
    if (req.session.user) return res.redirect("/");
    res.render("login", { error: null });
  });
  app.post("/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }), async (req, res) => {
    const username = text(req.body.username, 80).toLowerCase();
    const password = typeof req.body.password === "string" && Buffer.byteLength(req.body.password) <= 72 ? req.body.password : "";
    const result = await pool.query("SELECT id, name, role, password_hash FROM checkclass.users WHERE username = $1", [username]);
    const row = result.rows[0];
    const matches = await bcrypt.compare(password, row?.password_hash ?? dummyHash);
    if (!row || !matches) {
      return res.status(401).render("login", { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" });
    }
    await new Promise<void>((resolvePromise, reject) => req.session.regenerate(error => error ? reject(error) : resolvePromise()));
    req.session.user = { id: row.id, name: row.name, role: row.role };
    req.session.csrf = randomBytes(32).toString("hex");
    res.redirect("/");
  });
  app.post("/logout", requireUser, (req, res, next) => {
    req.session.destroy(error => {
      if (error) return next(error);
      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  });
  app.get("/password", requireUser, (_req, res) => res.render("password", { error: null }));
  app.post("/password", requireUser, rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }), async (req, res) => {
    const current = typeof req.body.current_password === "string" ? req.body.current_password : "";
    const password = typeof req.body.new_password === "string" ? req.body.new_password : "";
    if (!validPassword(password) || password !== req.body.confirm_password || Buffer.byteLength(current) > 72) {
      return res.status(400).render("password", { error: "รหัสผ่านใหม่ต้องตรงกัน มีอย่างน้อย 8 ตัวอักษร และไม่เกิน 72 ไบต์" });
    }
    const user = req.session.user!;
    const result = await pool.query("SELECT password_hash FROM checkclass.users WHERE id = $1", [user.id]);
    if (!result.rows[0] || !(await bcrypt.compare(current, result.rows[0].password_hash))) {
      return res.status(400).render("password", { error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" });
    }
    await pool.query("UPDATE checkclass.users SET password_hash = $1 WHERE id = $2", [await bcrypt.hash(password, 12), user.id]);
    await new Promise<void>((resolvePromise, reject) => req.session.regenerate(error => error ? reject(error) : resolvePromise()));
    req.session.user = user;
    req.session.csrf = randomBytes(32).toString("hex");
    res.redirect("/?password_changed=1");
  });
  app.get("/", requireUser, async (req, res) => {
    const result = await pool.query(
      `SELECT c.*, g.name AS group_name, u.name AS teacher_name,
       COALESCE(sc.student_count, 0) AS student_count
       FROM checkclass.courses c JOIN checkclass.groups g ON g.id = c.group_id JOIN checkclass.users u ON u.id = c.teacher_id
       LEFT JOIN (SELECT group_id, COUNT(*) AS student_count FROM checkclass.students GROUP BY group_id) sc ON sc.group_id = c.group_id
       WHERE ($1 = 'admin' OR c.teacher_id = $2) ORDER BY c.id DESC`,
      [req.session.user!.role, req.session.user!.id]
    );
    res.render("home", { courses: result.rows, passwordChanged: req.query.password_changed === "1" });
  });
  app.get("/admin", requireUser, requireAdmin, async (_req, res) => {
    const [groups, teachers, students] = await Promise.all([
      pool.query("SELECT * FROM checkclass.groups ORDER BY name"),
      pool.query("SELECT id, name, username FROM checkclass.users WHERE role = 'teacher' ORDER BY name"),
      pool.query("SELECT s.*, g.name AS group_name FROM checkclass.students s JOIN checkclass.groups g ON g.id = s.group_id ORDER BY g.name, s.student_code")
    ]);
    res.render("admin", { groups: groups.rows, teachers: teachers.rows, students: students.rows });
  });
  app.post("/admin/teachers", requireUser, requireAdmin, async (req, res) => {
    const name = text(req.body.name), username = text(req.body.username, 80).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!name || !/^[a-z0-9._-]{3,80}$/.test(username) || !validPassword(password)) {
      return bad(res, "กรอกชื่อ ชื่อผู้ใช้ (3–80 ตัวอักษรภาษาอังกฤษ ตัวเลข จุด ขีด หรือขีดล่าง) และรหัสผ่านอย่างน้อย 8 ตัวอักษร ไม่เกิน 72 ไบต์");
    }
    await pool.query("INSERT INTO checkclass.users (name, username, password_hash, role) VALUES ($1, $2, $3, 'teacher')", [name, username, await bcrypt.hash(password, 12)]);
    req.session.notice = { message: "เพิ่มผู้สอนเรียบร้อยแล้ว", path: "/admin" };
    res.redirect("/admin");
  });
  app.post("/admin/groups", requireUser, requireAdmin, async (req, res) => {
    const name = text(req.body.name);
    if (!name) return bad(res, "กรุณากรอกชื่อห้องหรือกลุ่มเรียนไม่เกิน 150 ตัวอักษร");
    await pool.query("INSERT INTO checkclass.groups (name) VALUES ($1)", [name]);
    req.session.notice = { message: "เพิ่มกลุ่มเรียนเรียบร้อยแล้ว", path: "/admin" };
    res.redirect("/admin");
  });
  app.post("/admin/students", requireUser, requireAdmin, async (req, res) => {
    const name = text(req.body.name), code = text(req.body.student_code, 80), groupId = id(req.body.group_id);
    if (!name || !code || !groupId) return bad(res, "กรุณากรอกข้อมูลนักเรียนและเลือกกลุ่มเรียนให้ครบ");
    await pool.query("INSERT INTO checkclass.students (name, student_code, group_id) VALUES ($1, $2, $3)", [name, code, groupId]);
    req.session.notice = { message: "เพิ่มนักเรียนหรือนักศึกษาเรียบร้อยแล้ว", path: "/admin" };
    res.redirect("/admin");
  });
  app.post("/admin/courses", requireUser, requireAdmin, async (req, res) => {
    const name = text(req.body.name), term = text(req.body.term, 80), groupId = id(req.body.group_id), teacherId = id(req.body.teacher_id);
    if (!name || !term || !groupId || !teacherId) return bad(res, "กรุณากรอกข้อมูลวิชาให้ครบ");
    const result = await pool.query(
      `INSERT INTO checkclass.courses (name, term, group_id, teacher_id)
       SELECT $1, $2, g.id, u.id FROM checkclass.groups g CROSS JOIN checkclass.users u
       WHERE g.id = $3 AND u.id = $4 AND u.role = 'teacher' RETURNING id`,
      [name, term, groupId, teacherId]
    );
    if (!result.rowCount) return bad(res, "ไม่พบกลุ่มเรียนหรือครูที่เลือก");
    req.session.notice = { message: "สร้างรายวิชาเรียบร้อยแล้ว", path: "/" };
    res.redirect("/");
  });
  app.get("/courses/:id", requireUser, async (req, res) => {
    const course = await courseFor(req);
    if (!course) return res.status(404).render("error", { message: "ไม่พบวิชาหรือคุณไม่มีสิทธิ์เข้าถึง" });
    const date = typeof req.query.date === "string" ? req.query.date : new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" });
    if (!validDate(date)) return bad(res, "วันที่ไม่ถูกต้อง");
    const [students, summary, history] = await Promise.all([
      pool.query(
        `SELECT s.*, a.status FROM checkclass.students s LEFT JOIN checkclass.attendance a ON a.student_id = s.id AND a.course_id = $1 AND a.attendance_date = $2
         WHERE s.group_id = $3 ORDER BY s.student_code`, [course.id, date, course.group_id]
      ),
      pool.query(
        `SELECT status, COUNT(*) AS count FROM checkclass.attendance WHERE course_id = $1 AND attendance_date = $2 GROUP BY status`, [course.id, date]
      ),
      pool.query(
        `SELECT h.old_status, h.new_status, h.reason, h.changed_at, s.name AS student_name, u.name AS editor_name
         FROM checkclass.attendance_audit h JOIN checkclass.students s ON s.id = h.student_id JOIN checkclass.users u ON u.id = h.changed_by
         WHERE h.course_id = $1 AND h.attendance_date = $2 AND h.old_status IS NOT NULL ORDER BY h.id DESC`,
        [course.id, date]
      )
    ]);
    res.render("course", { course, date, students: students.rows, summary: summary.rows, history: history.rows, saved: req.query.saved === "1" });
  });
  app.post("/courses/:id/attendance", requireUser, async (req, res) => {
    const course = await courseFor(req);
    if (!course) return res.status(404).render("error", { message: "ไม่พบวิชาหรือคุณไม่มีสิทธิ์เข้าถึง" });
    const date = req.body.date;
    const reason = text(req.body.reason, 500);
    if (!validDate(date) || (req.body.reason && !reason)) return bad(res, "วันที่หรือเหตุผลไม่ถูกต้อง");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT id FROM checkclass.courses WHERE id = $1 FOR UPDATE", [course.id]);
      const students = await client.query(
        `SELECT s.id, a.status FROM checkclass.students s LEFT JOIN checkclass.attendance a ON a.student_id = s.id AND a.course_id = $1 AND a.attendance_date = $2
         WHERE s.group_id = $3 ORDER BY s.id`, [course.id, date, course.group_id]
      );
      if (!students.rows.length || students.rows.some(row => !statuses.includes(req.body[`status_${row.id}`]))) {
        await client.query("ROLLBACK");
        return bad(res, "กรุณาเลือกสถานะให้ครบทุกคน และตรวจสอบว่ามีรายชื่อในกลุ่มเรียน");
      }
      if (students.rows.some(row => row.status && row.status !== req.body[`status_${row.id}`]) && !reason) {
        await client.query("ROLLBACK");
        return bad(res, "กรุณาระบุเหตุผลเมื่อแก้ไขสถานะที่เคยบันทึกแล้ว");
      }
      for (const student of students.rows) {
        const status = req.body[`status_${student.id}`];
        if (student.status === status) continue;
        await client.query(
          `INSERT INTO checkclass.attendance (course_id, student_id, attendance_date, status, updated_by)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (course_id, student_id, attendance_date)
           DO UPDATE SET status = EXCLUDED.status, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [course.id, student.id, date, status, req.session.user!.id]
        );
        await client.query(
          "INSERT INTO checkclass.attendance_audit (course_id, student_id, attendance_date, old_status, new_status, reason, changed_by) VALUES ($1, $2, $3, $4, $5, $6, $7)",
          [course.id, student.id, date, student.status, status, reason || null, req.session.user!.id]
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    res.redirect(`/courses/${course.id}?date=${date}&saved=1`);
  });
  app.get("/courses/:id/report.csv", requireUser, async (req, res) => {
    const course = await courseFor(req);
    if (!course) return res.status(404).render("error", { message: "ไม่พบวิชาหรือคุณไม่มีสิทธิ์เข้าถึง" });
    const records = await pool.query(
      `SELECT to_char(a.attendance_date, 'YYYY-MM-DD') AS attendance_date, s.student_code, s.name, a.status
       FROM checkclass.attendance a JOIN checkclass.students s ON s.id = a.student_id WHERE a.course_id = $1
       ORDER BY a.attendance_date DESC, s.student_code`, [course.id]
    );
    const lines = [["วันที่", "รหัสนักเรียน", "ชื่อ", "สถานะ"].map(csvCell).join(",")];
    for (const row of records.rows) {
      lines.push([row.attendance_date, row.student_code, row.name, labels[row.status]].map(csvCell).join(","));
    }
    res.type("text/csv").attachment(`attendance-${course.id}.csv`).send("\uFEFF" + lines.join("\r\n"));
  });
  app.use((_req, res) => res.status(404).render("error", { message: "ไม่พบหน้าที่ต้องการ" }));
  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    console.error(error);
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOTFOUND" && process.env.DATABASE_URL) {
      try {
        const url = new URL(process.env.DATABASE_URL);
        console.error("Database DNS diagnostics", {
          hostHash: createHash("sha256").update(url.hostname).digest("hex").slice(0, 12),
          pooler: url.hostname.endsWith(".pooler.supabase.com"),
          port: url.port
        });
      } catch {
        console.error("Database DNS diagnostics: invalid DATABASE_URL");
      }
    }
    if (res.headersSent) return next(error);
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : "";
    if (code === "23505") return res.status(409).render("error", { message: "ข้อมูลนี้มีอยู่แล้ว กรุณาตรวจสอบและลองใหม่" });
    if (code === "23503") return res.status(400).render("error", { message: "ไม่พบข้อมูลที่เลือก กรุณาตรวจสอบและลองใหม่" });
    res.status(500).render("error", { message: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่หรือติดต่อผู้ดูแล" });
  });
  return app;
}
