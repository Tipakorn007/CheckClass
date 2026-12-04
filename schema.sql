CREATE SCHEMA IF NOT EXISTS checkclass;
CREATE TABLE IF NOT EXISTS checkclass.session (
  sid VARCHAR PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMP(6) NOT NULL
);
CREATE INDEX IF NOT EXISTS session_expire_idx ON checkclass.session (expire);
CREATE TABLE IF NOT EXISTS checkclass.users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name VARCHAR(150) NOT NULL,
  role VARCHAR(10) NOT NULL CHECK (role IN ('admin', 'teacher'))
);
CREATE TABLE IF NOT EXISTS checkclass.groups (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS checkclass.students (
  id SERIAL PRIMARY KEY,
  student_code VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  group_id INTEGER NOT NULL REFERENCES checkclass.groups(id)
);
CREATE TABLE IF NOT EXISTS checkclass.courses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  term VARCHAR(80) NOT NULL,
  group_id INTEGER NOT NULL REFERENCES checkclass.groups(id),
  teacher_id INTEGER NOT NULL REFERENCES checkclass.users(id)
);
CREATE TABLE IF NOT EXISTS checkclass.attendance (
  course_id INTEGER NOT NULL REFERENCES checkclass.courses(id),
  student_id INTEGER NOT NULL REFERENCES checkclass.students(id),
  attendance_date DATE NOT NULL,
  status VARCHAR(10) NOT NULL CHECK (status IN ('present', 'absent', 'late', 'leave')),
  updated_by INTEGER NOT NULL REFERENCES checkclass.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (course_id, student_id, attendance_date)
);
CREATE TABLE IF NOT EXISTS checkclass.attendance_audit (
  id SERIAL PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES checkclass.courses(id),
  student_id INTEGER NOT NULL REFERENCES checkclass.students(id),
  attendance_date DATE NOT NULL,
  old_status VARCHAR(10),
  new_status VARCHAR(10) NOT NULL,
  reason TEXT,
  changed_by INTEGER NOT NULL REFERENCES checkclass.users(id),
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
