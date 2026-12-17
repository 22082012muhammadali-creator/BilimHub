# BilimHub — PostgreSQL Backend API Shartnomasi (Contract)

Frontenddagi barcha so‘rovlar `frontend/src/services/` papkasidan `http://localhost:5000/api` manziliga yuboriladi (`VITE_USE_MOCK=false` qilinganda).

> **Muhim eslatma:** Frontendda barcha maydon nomlari **camelCase** (`fullName`, `lessonsCount`, `teacherName`, `createdAt`, ...) ko‘rinishida ishlatilgan. PostgreSQLda ustunlarni `snake_case` qilsangiz ham, SQL `AS "fullName"` aliasi yoki serializer orqali **camelCase** JSON qaytarsangiz frontendga 100% mos tushadi.

---

## 1. PostgreSQL Jadvallar Tuzilmasi (Namuna DDL)

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  username VARCHAR(80) UNIQUE NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(40) NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student', -- 'student' | 'admin'
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE teachers (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  experience VARCHAR(60) NOT NULL,
  bio TEXT NOT NULL,
  students_count INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.9,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(80) NOT NULL,      -- 'Dasturlash' | 'Dizayn' | 'Tillar'
  level VARCHAR(60) NOT NULL,         -- 'Boshlang‘ich' | 'O‘rta' | 'Yuqori'
  duration VARCHAR(60) NOT NULL,
  lessons_count INTEGER NOT NULL DEFAULT 36,
  price INTEGER NOT NULL,
  schedule VARCHAR(160) NOT NULL,
  teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  teacher_name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  modules JSONB NOT NULL DEFAULT '[]'::jsonb,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.9,
  students_count INTEGER NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE enrollments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  student_name VARCHAR(150) NOT NULL,
  student_phone VARCHAR(40) NOT NULL,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  course_title VARCHAR(180) NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Kutilmoqda', -- 'Kutilmoqda' | 'Tasdiqlangan' | 'Bekor qilindi'
  notes TEXT DEFAULT '',
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE quizzes (
  id SERIAL PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(80) NOT NULL,
  difficulty VARCHAR(60) NOT NULL DEFAULT 'O‘rta',
  duration_minutes INTEGER NOT NULL DEFAULT 10,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb
  -- Har bir savol: { id, question, options: string[], correctIndex: number, explanation?: string }
);

CREATE TABLE quiz_results (
  id SERIAL PRIMARY KEY,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  quiz_title VARCHAR(180) NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  student_name VARCHAR(150) NOT NULL,
  correct_count INTEGER NOT NULL,
  total INTEGER NOT NULL,
  percentage INTEGER NOT NULL,
  time_spent_seconds INTEGER NOT NULL DEFAULT 0,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE course_reviews (
  id SERIAL PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_name VARCHAR(150) NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE consultations (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  topic VARCHAR(160) DEFAULT '',
  status VARCHAR(40) NOT NULL DEFAULT 'Yangi',
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);
```

---

## 2. Endpointlar Ro‘yxati

### Auth (`/api/auth`) — `authService.js`
| Metod | Endpoint | Auth | Body | Javob |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | Yo‘q | `{ identifier, password }` | `{ token, user }` |
| `POST` | `/api/auth/register` | Yo‘q | `{ fullName, username, email, phone, password, confirmPassword, courseId? }` | `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | — | `user` (parolsiz) |
| `PATCH` | `/api/auth/me` | Bearer | `{ fullName, phone, email? }` | Yangilangan `user` |
| `GET` / `PUT` | `/api/students/profile` | Bearer | `PUT`: `{ fullName, phone, email? }` | `user` (parolsiz) |

### Kurslar (`/api/courses`) — `courseService.js`
| Metod | Endpoint | Auth | Body | Javob |
|---|---|---|---|---|
| `GET` | `/api/courses` | Yo‘q | — | `Course[]` |
| `GET` | `/api/courses/:id` | Yo‘q | — | `Course` |
| `POST` | `/api/courses` | Admin | `{ title, category, level, duration, lessonsCount, price, schedule, teacherName, description, modules }` | Yaratilgan `Course` |
| `PUT` | `/api/courses/:id` | Admin | Yangilanadigan maydonlar | Yangilangan `Course` |
| `DELETE` | `/api/courses/:id` | Admin | — | `204` yoki `{ deleted: true }` |
| `GET` | `/api/courses/:id/reviews` | Yo‘q | — | `Review[]` |
| `POST` | `/api/courses/:id/reviews` | Student Bearer | `{ authorName?, rating, comment }` | Yaratilgan `Review` |

### O‘qituvchilar (`/api/teachers`) — `teacherService.js`
| Metod | Endpoint | Auth | Body | Javob |
|---|---|---|---|---|
| `GET` | `/api/teachers` | Yo‘q | — | `Teacher[]` |
| `GET` | `/api/teachers/:id` | Yo‘q | — | `Teacher` |
| `GET` | `/api/teachers/:id/courses` | Yo‘q | — | `Course[]` |
| `POST` | `/api/teachers` | Admin | `{ fullName, specialty, experience, bio, skills? }` | Yaratilgan `Teacher` |
| `PUT` | `/api/teachers/:id` | Admin | Yangilanadigan maydonlar | Yangilangan `Teacher` |
| `DELETE` | `/api/teachers/:id` | Admin | — | `204` yoki `{ deleted: true }` |

### Arizalar (`/api/enrollments`) — `enrollmentService.js`
| Metod | Endpoint | Auth | Body | Javob |
|---|---|---|---|---|
| `GET` | `/api/enrollments` | Admin | — | `Enrollment[]` |
| `GET` | `/api/enrollments/my`, `/api/enrollments/my-courses` | Student Bearer | — | Joriy talabaning `Enrollment[]` |
| `POST` | `/api/enrollments` | Student Bearer | `{ userId?, studentId?, studentName?, studentPhone?, courseId, courseTitle?, notes? }` | Yaratilgan `Enrollment` |
| `PATCH` | `/api/enrollments/:id` | Admin | `{ status }` | Yangilangan `Enrollment` |

### Testlar (`/api/quizzes`) — `quizService.js`
| Metod | Endpoint | Auth | Body | Javob |
|---|---|---|---|---|
| `GET` | `/api/quizzes` | Yo‘q | — | `Quiz[]` |
| `POST` | `/api/quizzes/:id/submit` | Ixtiyoriy | `{ answers, studentName, timeSpentSeconds }` | `{ id, quizId, quizTitle, correctCount, total, percentage, timeSpentSeconds, completedAt, breakdown }` |
| `GET` | `/api/quizzes/results` | Admin | — | `QuizResult[]` |
| `GET` | `/api/quizzes/results/my` | Bearer | — | Joriy talabaning `QuizResult[]` |

### Foydalanuvchilar va Platforma — `userService.js`, `platformService.js`
| Metod | Endpoint | Auth | Body | Javob |
|---|---|---|---|---|
| `GET` | `/api/users` | Admin | — | `User[]` (parolsiz) |
| `DELETE` | `/api/users/:id` | Admin | — | `204` yoki `{ deleted: true }` |
| `GET` | `/api/stats` | Yo‘q | — | `{ graduates, activeCourses, teachers, students, employmentRate, rating }` |
| `POST` | `/api/consultations` | Yo‘q | `{ fullName, phone, topic }` | Yaratilgan `Consultation` |
| `GET` | `/api/consultations` | Admin | — | `Consultation[]` |

---

## 3. PostgreSQL Backendni Ulash Qadamlari

1. Backend serveringizni `http://localhost:5000` portida ishga tushiring (`CORS` yoqilgan bo‘lsin).
2. [frontend/.env](file:///C:/Users/muhmmadali/Desktop/full-stack%20project/frontend/.env) faylida `VITE_USE_MOCK=false` qiling.
3. Frontend token mavjud bo‘lsa `Authorization: Bearer <token>` sarlavhasini yuboradi; `/api/enrollments` yaratish va `/api/courses/:id/reviews` yaratish amallari backendda Student tokenini talab qiladi.
