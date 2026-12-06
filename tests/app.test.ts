import { beforeAll, describe, expect, spyOn, test } from "bun:test";
import { readFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import session from "express-session";
import { DataType, newDb } from "pg-mem";
import request from "supertest";
import { createApp } from "../src/app";

const db = newDb();
db.public.registerFunction({
  name: "to_char",
  args: [DataType.timestamp, DataType.text],
  returns: DataType.text,
  implementation: (date: Date) => date.toISOString().slice(0, 10)
});
const Pg = db.adapters.createPg();
const pool = new Pg.Pool();
const app = createApp(pool, { secret: "test-secret-with-more-than-32-characters", secure: false, trustProxy: false, store: new session.MemoryStore() });

async function token(agent: ReturnType<typeof request.agent>, url: string) {
  const response = await agent.get(url).expect(200);
  const match = response.text.match(/name="_csrf" value="([a-f0-9]+)"/);
  if (!match?.[1]) throw new Error("Missing CSRF token");
  return match[1];
}
async function login(username: string) {
  const agent = request.agent(app);
  const csrf = await token(agent, "/login");
  await agent.post("/login").type("form").send({ _csrf: csrf, username, password: "password-for-test" }).expect(302);
  return agent;
}

beforeAll(async () => {
  await pool.query(await readFile("schema.sql", "utf8"));
  const hash = await bcrypt.hash("password-for-test", 4);
  await pool.query("INSERT INTO checkclass.users (username, name, password_hash, role) VALUES ($1, $2, $3, $4), ($5, $6, $7, $8), ($9, $10, $11, $12)",
    ["admin", "Admin", hash, "admin", "teacher1", "Teacher One", hash, "teacher", "teacher2", "Teacher Two", hash, "teacher"]);
  await pool.query("INSERT INTO checkclass.groups (name) VALUES ('Group A')");
  await pool.query("INSERT INTO checkclass.students (student_code, name, group_id) VALUES ('S1', 'Student One', 1), ('S2', 'Student Two', 1)");
  await pool.query("INSERT INTO checkclass.courses (name, term, group_id, teacher_id) VALUES ('Course A', '1/2569', 1, 2)");
});

describe("attendance", () => {
  test("renders an error page if the session store fails", async () => {
    class FailingStore extends session.MemoryStore {
      fail = false;
      get(sid: string, callback: (error?: unknown, session?: session.SessionData | null) => void) {
        if (this.fail) return callback(Object.assign(new Error("Session store unavailable"), { code: "ENOTFOUND" }));
        return super.get(sid, callback);
      }
    }
    const previousUrl = process.env.DATABASE_URL;
    const logger = spyOn(console, "error").mockImplementation(() => {});
    try {
      process.env.DATABASE_URL = "postgresql://test:secret@aws.pooler.supabase.com:6543/postgres";
      const store = new FailingStore();
      const testApp = createApp(pool, { secret: "test-secret-with-more-than-32-characters", secure: false, trustProxy: false, store });
      const client = request.agent(testApp);
      await client.get("/login").expect(200);
      store.fail = true;
      const response = await client.get("/login").expect(500);
      expect(response.text).toContain("เกิดข้อผิดพลาดในระบบ");
      const diagnostic = logger.mock.calls.find(call => call[0] === "Database DNS diagnostics");
      expect(diagnostic?.[1]).toMatchObject({ pooler: true, port: "6543" });
      expect(JSON.stringify(diagnostic)).not.toContain("secret");
    } finally {
      if (previousUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = previousUrl;
      logger.mockRestore();
    }
  });
  test("sets a secure session cookie behind a trusted HTTPS proxy", async () => {
    const proxiedApp = createApp(pool, { secret: "test-secret-with-more-than-32-characters", secure: true, trustProxy: true, store: new session.MemoryStore() });
    const response = await request(proxiedApp).get("/login").set("X-Forwarded-Proto", "https").expect(200);
    expect(response.headers["set-cookie"]).toBeDefined();
    expect(String(response.headers["set-cookie"])).toContain("Secure");
  });
  test("serves the stylesheet at the Vercel public asset path", async () => {
    const response = await request(app).get("/static/style.css").expect(200);
    expect(response.headers["content-type"]).toContain("text/css");
  });
  test("requires login, CSRF, and course ownership", async () => {
    await request(app).get("/courses/1").expect(302);
    const teacher = await login("teacher2");
    await teacher.get("/courses/1?date=2026-12-01").expect(404);
    await teacher.get("/courses/1/report.csv").expect(404);
    await teacher.get("/admin").expect(403);
    await teacher.post("/admin/groups").type("form").send({ name: "Invalid" }).expect(403);
    const csrf = await token(teacher, "/");
    await teacher.post("/admin/groups").type("form").send({ _csrf: csrf, name: "Invalid" }).expect(403);
    await teacher.post("/courses/1/attendance").type("form").send({ _csrf: csrf, date: "2026-12-01" }).expect(404);
  });
  test("allows only administrators to add a group and create a teacher account", async () => {
    const admin = await login("admin");
    const csrf = await token(admin, "/admin");
    await admin.post("/admin/groups").type("form").send({ _csrf: csrf, name: "Group B" }).expect(302);
    await admin.post("/admin/teachers").type("form").send({ _csrf: csrf, name: "Another Teacher", username: "teacher3", password: "1234567" }).expect(400);
    await admin.post("/admin/teachers").type("form").send({ _csrf: csrf, name: "Another Teacher", username: "teacher3", password: "12345678" }).expect(302);
    expect((await pool.query("SELECT name FROM checkclass.groups WHERE name = 'Group B'")).rows).toHaveLength(1);
    expect((await pool.query("SELECT name FROM checkclass.users WHERE username = 'teacher3'")).rows).toHaveLength(1);
  });

  test("shows the current section and course information", async () => {
    const teacher = await login("teacher1");
    const home = await teacher.get("/").expect(200);
    expect(home.text).toContain('href="/" aria-current="page"');
    expect(home.text).toContain("Course A");
    expect(home.text).toContain("Group A");
    expect(home.text).toContain("Teacher One");
    expect(home.text).toContain("2 คน");
    expect(home.text).toContain('href="/courses/1"');
    const course = await teacher.get("/courses/1?date=2026-12-01").expect(200);
    expect(course.text).toContain('href="/" aria-current="page"');
    const password = await teacher.get("/password").expect(200);
    expect(password.text).toContain('href="/password" aria-current="page"');
    expect(password.text).not.toContain('href="/admin"');
  });

  test("confirms successful administration changes once after redirect", async () => {
    const admin = await login("admin");
    const csrf = await token(admin, "/admin");
    const group = await admin.post("/admin/groups").type("form").send({ _csrf: csrf, name: "Group C" }).expect(302);
    expect(group.headers.location).toBe("/admin");
    await admin.get("/favicon.ico").expect(404);
    expect((await admin.get("/admin").expect(200)).text).toContain("เพิ่มกลุ่มเรียนเรียบร้อยแล้ว");
    expect((await admin.get("/admin").expect(200)).text).not.toContain("เพิ่มกลุ่มเรียนเรียบร้อยแล้ว");
    const groupId = String((await pool.query("SELECT id FROM checkclass.groups WHERE name = 'Group C'")).rows[0].id);
    const cases = [
      { url: "/admin/teachers", data: { name: "New Teacher", username: "teacher4", password: "password-for-test" }, destination: "/admin", message: "เพิ่มผู้สอนเรียบร้อยแล้ว" },
      { url: "/admin/students", data: { name: "New Student", student_code: "S3", group_id: groupId }, destination: "/admin", message: "เพิ่มนักเรียนหรือนักศึกษาเรียบร้อยแล้ว" }
    ];
    for (const item of cases) {
      const response = await admin.post(item.url).type("form").send({ _csrf: csrf, ...item.data }).expect(302);
      expect(response.headers.location).toBe(item.destination);
      const page = await admin.get(item.destination).expect(200);
      expect(page.text).toContain(item.message);
      expect((await admin.get(item.destination).expect(200)).text).not.toContain(item.message);
    }
    // pg-mem does not support the existing CROSS JOIN used by this insert.
    const courseInsert = spyOn(pool, "query").mockResolvedValueOnce({ rows: [{ id: 1 }], rowCount: 1, command: "INSERT", oid: 0, fields: [] });
    try {
      await admin.post("/admin/courses").type("form").send({ _csrf: csrf, name: "New Course", term: "1/2569", group_id: groupId, teacher_id: "2" }).expect(302);
      expect((await admin.get("/").expect(200)).text).toContain("สร้างรายวิชาเรียบร้อยแล้ว");
      expect((await admin.get("/").expect(200)).text).not.toContain("สร้างรายวิชาเรียบร้อยแล้ว");
    } finally {
      courseInsert.mockRestore();
    }
  });

  test("validates complete attendance, records changes and requires a reason", async () => {
    const teacher = await login("teacher1");
    const csrf = await token(teacher, "/courses/1?date=2026-12-01");
    const url = "/courses/1/attendance";
    await teacher.post(url).type("form").send({ _csrf: csrf, date: "2026-12-01", status_1: "present" }).expect(400);
    expect((await pool.query("SELECT * FROM checkclass.attendance")).rows).toHaveLength(0);
    await teacher.post(url).type("form").send({ _csrf: csrf, date: "2026-12-01", status_1: "present", status_2: "absent" }).expect(302);
    expect((await pool.query("SELECT * FROM checkclass.attendance_audit")).rows).toHaveLength(2);
    await teacher.post(url).type("form").send({ _csrf: csrf, date: "2026-12-01", status_1: "late", status_2: "absent" }).expect(400);
    expect((await pool.query("SELECT status FROM checkclass.attendance WHERE student_id = 1")).rows[0].status).toBe("present");
    await teacher.post(url).type("form").send({ _csrf: csrf, date: "2026-12-01", status_1: "late", status_2: "absent", reason: "Correction" }).expect(302);
    const audit = await pool.query("SELECT old_status, new_status, reason FROM checkclass.attendance_audit WHERE old_status IS NOT NULL");
    expect(audit.rows).toHaveLength(1);
    expect(audit.rows[0]).toMatchObject({ old_status: "present", new_status: "late", reason: "Correction" });
    const report = await teacher.get("/courses/1/report.csv").expect(200);
    expect(report.text).toContain("2026-12-01");
    expect(report.text).toContain("Student One");
    expect(report.text).toContain("สาย");
    const page = await teacher.get("/courses/1?date=2026-12-01").expect(200);
    expect(page.text).toContain("Correction");
  });
  test("renders attendance summary from the selected students for the requested date", async () => {
    const teacher = await login("teacher1");
    const date = "2026-12-02";
    const page = await teacher.get(`/courses/1?date=${date}`).expect(200);
    expect(page.text).toContain('data-status-count="present">0</strong>');
    expect(page.text).toContain('data-status-count="absent">0</strong>');
    expect(page.text).toContain('src="/static/course.js"');
    expect(page.text).not.toContain("มาทั้งหมด");
    const csrf = await token(teacher, `/courses/1?date=${date}`);
    await teacher.post("/courses/1/attendance").type("form").send({ _csrf: csrf, date, status_1: "leave", status_2: "leave" }).expect(302);
    const saved = await teacher.get(`/courses/1?date=${date}`).expect(200);
    expect(saved.text).toContain('data-status-count="leave">2</strong>');
    expect(saved.text).toContain('data-status-count="present">0</strong>');
    await teacher.get("/static/course.js").expect(200);
  });
  test("escapes spreadsheet formulas in CSV output", async () => {
    await pool.query("UPDATE checkclass.students SET name = '=1+1' WHERE id = 1");
    const teacher = await login("teacher1");
    const report = await teacher.get("/courses/1/report.csv").expect(200);
    expect(report.text).toContain("\"'=1+1\"");
  });
  test("changes password only after verifying the current password", async () => {
    const teacher = await login("teacher2");
    const csrf = await token(teacher, "/password");
    await teacher.post("/password").type("form").send({ _csrf: csrf, current_password: "wrong", new_password: "new-password-123", confirm_password: "new-password-123" }).expect(400);
    await teacher.post("/password").type("form").send({ _csrf: csrf, current_password: "password-for-test", new_password: "1234567", confirm_password: "1234567" }).expect(400);
    await teacher.post("/password").type("form").send({ _csrf: csrf, current_password: "password-for-test", new_password: "12345678", confirm_password: "12345678" }).expect(302);
    const another = request.agent(app);
    const loginToken = await token(another, "/login");
    await another.post("/login").type("form").send({ _csrf: loginToken, username: "teacher2", password: "password-for-test" }).expect(401);
    await another.post("/login").type("form").send({ _csrf: loginToken, username: "teacher2", password: "12345678" }).expect(302);
  });
});
