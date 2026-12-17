const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const requestBody = (schema) => ({
  required: true,
  content: {
    "application/json": {
      schema: { $ref: `#/components/schemas/${schema}` },
    },
  },
});

const idParameter = (name = "id") => ({
  in: "path",
  name,
  required: true,
  schema: { type: "integer", minimum: 1 },
});

const options = {
  apis: [],
  definition: {
    openapi: "3.0.0",
    info: {
      title: "BilimHub Education API",
      version: "1.0.0",
    },
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Register: {
          type: "object",
          required: ["fullName", "username", "email", "phone", "password", "confirmPassword"],
          properties: {
            fullName: { type: "string" },
            username: { type: "string", minLength: 3 },
            email: { type: "string", format: "email" },
            phone: { type: "string" },
            password: { type: "string", minLength: 6 },
            confirmPassword: { type: "string" },
            courseId: { type: "integer", minimum: 1, nullable: true },
          },
        },
        Login: {
          type: "object",
          required: ["identifier", "password"],
          properties: {
            identifier: { type: "string", description: "Username yoki email" },
            password: { type: "string" },
          },
        },
        Profile: {
          type: "object",
          required: ["fullName", "phone"],
          properties: {
            fullName: { type: "string" },
            phone: { type: "string" },
            email: { type: "string", format: "email" },
          },
        },
        TeacherInput: {
          type: "object",
          properties: {
            userId: { type: "integer", minimum: 1 },
            fullName: { type: "string" },
            specialty: { type: "string" },
            specialization: { type: "string" },
            experience: { type: "string" },
            bio: { type: "string" },
            photo: { type: "string" },
          },
        },
        CategoryInput: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            image: { type: "string" },
          },
        },
        CourseInput: {
          type: "object",
          required: ["title", "description", "price", "level"],
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            image: { type: "string" },
            price: { type: "integer", minimum: 0 },
            duration: { type: "string" },
            schedule: { type: "string" },
            level: { type: "string" },
            categoryId: { type: "integer", minimum: 1 },
            category: { type: "string" },
            teacherId: { type: "integer", minimum: 1 },
            teacherName: { type: "string" },
            isPublished: { type: "boolean" },
            lessonsCount: { type: "integer", minimum: 0 },
            modules: { type: "array", items: { type: "string" } },
          },
          description: "Yaratishda categoryId yoki category, teacherId yoki teacherName va duration yoki schedule talab qilinadi.",
        },
        CourseUpdate: {
          type: "object",
          minProperties: 1,
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            image: { type: "string" },
            price: { type: "integer", minimum: 0 },
            duration: { type: "string" },
            schedule: { type: "string" },
            level: { type: "string" },
            categoryId: { type: "integer", minimum: 1 },
            category: { type: "string" },
            teacherId: { type: "integer", minimum: 1 },
            teacherName: { type: "string" },
            isPublished: { type: "boolean" },
            modules: { type: "array", items: { type: "string" } },
          },
        },
        EnrollmentInput: {
          type: "object",
          required: ["courseId"],
          properties: {
            userId: { type: "integer", minimum: 1 },
            studentId: { type: "integer", minimum: 1 },
            studentName: { type: "string" },
            studentPhone: { type: "string" },
            courseId: { type: "integer", minimum: 1 },
            courseTitle: { type: "string" },
            notes: { type: "string" },
          },
        },
        EnrollmentUpdate: {
          type: "object",
          minProperties: 1,
          properties: {
            status: { type: "string", enum: ["Kutilmoqda", "Tasdiqlangan", "Bekor qilindi"] },
            progress: { type: "integer", minimum: 0, maximum: 100 },
          },
        },
        LessonInput: {
          type: "object",
          required: ["courseId", "title"],
          properties: {
            courseId: { type: "integer", minimum: 1 },
            title: { type: "string" },
            description: { type: "string" },
            videoUrl: { type: "string" },
            order: { type: "integer", minimum: 1 },
          },
        },
        LessonUpdate: {
          type: "object",
          minProperties: 1,
          properties: {
            courseId: { type: "integer", minimum: 1 },
            title: { type: "string" },
            description: { type: "string" },
            videoUrl: { type: "string" },
            order: { type: "integer", minimum: 1 },
          },
        },
        ReviewInput: {
          type: "object",
          required: ["rating", "comment"],
          properties: {
            authorName: { type: "string" },
            rating: { type: "integer", minimum: 1, maximum: 5 },
            comment: { type: "string" },
          },
        },
        QuizSubmission: {
          type: "object",
          required: ["answers"],
          properties: {
            answers: { type: "object", additionalProperties: { type: "integer", minimum: 0 } },
            studentName: { type: "string" },
            timeSpentSeconds: { type: "integer", minimum: 0 },
          },
        },
        ConsultationInput: {
          type: "object",
          required: ["fullName", "phone"],
          properties: {
            fullName: { type: "string" },
            phone: { type: "string" },
            topic: { type: "string" },
          },
        },
      },
    },
    paths: {
      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a student",
          requestBody: requestBody("Register"),
          responses: { 201: { description: "Student registered" }, 400: { description: "Invalid input" }, 409: { description: "Username or email is already used" } },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login using username or email",
          requestBody: requestBody("Login"),
          responses: { 200: { description: "JWT and user" }, 400: { description: "Invalid input" }, 401: { description: "Invalid credentials" } },
        },
      },
      "/api/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Logout",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Logged out" }, 401: { description: "Unauthorized" } },
        },
      },
      "/api/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get current user",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Current user without password" }, 401: { description: "Unauthorized" } },
        },
        patch: {
          tags: ["Auth"],
          summary: "Update current user profile",
          security: [{ bearerAuth: [] }],
          requestBody: requestBody("Profile"),
          responses: { 200: { description: "Updated profile" }, 400: { description: "Invalid input" }, 401: { description: "Unauthorized" } },
        },
      },
      "/api/students/profile": {
        get: {
          tags: ["Students"],
          summary: "Get student profile",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Profile" }, 401: { description: "Unauthorized" } },
        },
        put: {
          tags: ["Students"],
          summary: "Update student profile",
          security: [{ bearerAuth: [] }],
          requestBody: requestBody("Profile"),
          responses: { 200: { description: "Updated profile" }, 400: { description: "Invalid input" }, 401: { description: "Unauthorized" } },
        },
      },
      "/api/users": {
        get: {
          tags: ["Users"],
          summary: "List users",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Users without password hashes" }, 401: { description: "Unauthorized" }, 403: { description: "Admin only" } },
        },
      },
      "/api/users/{id}": {
        delete: {
          tags: ["Users"],
          summary: "Delete user",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          responses: { 200: { description: "Deleted" }, 400: { description: "User is still referenced" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
      },
      "/api/admin/students": {
        get: {
          tags: ["Admin"],
          summary: "List students",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Students" }, 403: { description: "Admin only" } },
        },
      },
      "/api/teachers": {
        get: {
          tags: ["Teachers"],
          summary: "List teachers",
          responses: { 200: { description: "Teachers" } },
        },
        post: {
          tags: ["Teachers"],
          summary: "Create a teacher profile",
          security: [{ bearerAuth: [] }],
          requestBody: requestBody("TeacherInput"),
          responses: { 201: { description: "Teacher created" }, 400: { description: "Invalid input" }, 403: { description: "Admin only" } },
        },
      },
      "/api/teachers/{id}": {
        get: {
          tags: ["Teachers"],
          summary: "Get teacher",
          parameters: [idParameter()],
          responses: { 200: { description: "Teacher" }, 404: { description: "Not found" } },
        },
        put: {
          tags: ["Teachers"],
          summary: "Update teacher",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          requestBody: requestBody("TeacherInput"),
          responses: { 200: { description: "Updated" }, 400: { description: "Invalid input" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
        delete: {
          tags: ["Teachers"],
          summary: "Delete teacher",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          responses: { 200: { description: "Deleted" }, 400: { description: "Teacher is assigned to courses" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
      },
      "/api/teachers/{id}/courses": {
        get: {
          tags: ["Teachers"],
          summary: "List a teacher's courses",
          parameters: [idParameter()],
          responses: { 200: { description: "Teacher courses" }, 404: { description: "Teacher not found" } },
        },
      },
      "/api/admin/teachers": {
        get: {
          tags: ["Admin"],
          summary: "List teachers for administration",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Teachers" }, 403: { description: "Admin only" } },
        },
      },
      "/api/categories": {
        get: {
          tags: ["Categories"],
          summary: "List categories",
          responses: { 200: { description: "Categories" } },
        },
      },
      "/api/categories/{id}": {
        put: {
          tags: ["Categories"],
          summary: "Update category",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          requestBody: requestBody("CategoryInput"),
          responses: { 200: { description: "Updated" }, 400: { description: "Invalid input" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
      },
      "/api/admin/categories": {
        get: {
          tags: ["Admin"],
          summary: "List categories for administration",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Categories" }, 403: { description: "Admin only" } },
        },
        post: {
          tags: ["Admin"],
          summary: "Create category",
          security: [{ bearerAuth: [] }],
          requestBody: requestBody("CategoryInput"),
          responses: { 201: { description: "Created" }, 400: { description: "Invalid input" }, 403: { description: "Admin only" } },
        },
      },
      "/api/admin/categories/{id}": {
        delete: {
          tags: ["Admin"],
          summary: "Delete category",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          responses: { 200: { description: "Deleted" }, 400: { description: "Category is assigned to courses" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
      },
      "/api/courses": {
        get: {
          tags: ["Courses"],
          summary: "List, search, filter and paginate courses",
          parameters: [
            { in: "query", name: "search", schema: { type: "string" } },
            { in: "query", name: "category", schema: { type: "string", description: "Category ID or category name" } },
            { in: "query", name: "level", schema: { type: "string" } },
            { in: "query", name: "page", schema: { type: "integer", minimum: 1 } },
            { in: "query", name: "limit", schema: { type: "integer", minimum: 1, maximum: 100 } },
          ],
          responses: { 200: { description: "Course array" }, 400: { description: "Invalid pagination values" } },
        },
        post: {
          tags: ["Courses"],
          summary: "Create course",
          security: [{ bearerAuth: [] }],
          requestBody: requestBody("CourseInput"),
          responses: { 201: { description: "Created course" }, 400: { description: "Invalid input or related record" }, 403: { description: "Admin only" } },
        },
      },
      "/api/courses/search": {
        get: {
          tags: ["Courses"],
          summary: "Search and filter courses",
          parameters: [
            { in: "query", name: "search", schema: { type: "string" } },
            { in: "query", name: "category", schema: { type: "string" } },
            { in: "query", name: "level", schema: { type: "string" } },
          ],
          responses: { 200: { description: "Course array" } },
        },
      },
      "/api/courses/{id}": {
        get: {
          tags: ["Courses"],
          summary: "Get course details",
          parameters: [idParameter()],
          responses: { 200: { description: "Course" }, 404: { description: "Not found" } },
        },
        put: {
          tags: ["Courses"],
          summary: "Update course",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          requestBody: requestBody("CourseUpdate"),
          responses: { 200: { description: "Updated" }, 400: { description: "Invalid input or related record" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
        delete: {
          tags: ["Courses"],
          summary: "Delete course and its lessons, enrollments, and reviews",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          responses: { 200: { description: "Deleted" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
      },
      "/api/admin/courses": {
        get: {
          tags: ["Admin"],
          summary: "List courses for administration",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Courses" }, 403: { description: "Admin only" } },
        },
      },
      "/api/courses/{courseId}/reviews": {
        get: {
          tags: ["Reviews"],
          summary: "List course reviews",
          parameters: [idParameter("courseId")],
          responses: { 200: { description: "Reviews" } },
        },
        post: {
          tags: ["Reviews"],
          summary: "Create review for the current student",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter("courseId")],
          requestBody: requestBody("ReviewInput"),
          responses: { 201: { description: "Created" }, 400: { description: "Invalid input" }, 401: { description: "Login required" }, 403: { description: "Student role required" } },
        },
      },
      "/api/courses/{courseId}/lessons": {
        get: {
          tags: ["Lessons"],
          summary: "List lessons for a course",
          parameters: [idParameter("courseId")],
          responses: { 200: { description: "Lessons" } },
        },
      },
      "/api/lessons/course/{courseId}": {
        get: {
          tags: ["Lessons"],
          summary: "List lessons by course",
          parameters: [idParameter("courseId")],
          responses: { 200: { description: "Lessons" } },
        },
      },
      "/api/lessons": {
        post: {
          tags: ["Lessons"],
          summary: "Create lesson",
          security: [{ bearerAuth: [] }],
          requestBody: requestBody("LessonInput"),
          responses: { 201: { description: "Created" }, 400: { description: "Invalid input" }, 403: { description: "Admin or course teacher required" } },
        },
      },
      "/api/lessons/{id}": {
        put: {
          tags: ["Lessons"],
          summary: "Update lesson",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          requestBody: requestBody("LessonUpdate"),
          responses: { 200: { description: "Updated" }, 400: { description: "Invalid input" }, 403: { description: "Admin or course teacher required" }, 404: { description: "Not found" } },
        },
        delete: {
          tags: ["Lessons"],
          summary: "Delete lesson",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          responses: { 200: { description: "Deleted" }, 403: { description: "Admin only" }, 404: { description: "Not found" } },
        },
      },
      "/api/enrollments": {
        get: {
          tags: ["Enrollments"],
          summary: "List enrollments",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Enrollments" }, 403: { description: "Admin only" } },
        },
        post: {
          tags: ["Enrollments"],
          summary: "Enroll the authenticated student in a course",
          security: [{ bearerAuth: [] }],
          requestBody: requestBody("EnrollmentInput"),
          responses: { 201: { description: "Created" }, 400: { description: "Invalid input or course" }, 401: { description: "Login required" }, 403: { description: "Student role required" } },
        },
      },
      "/api/enrollments/my": {
        get: {
          tags: ["Enrollments"],
          summary: "List current student's enrollments",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Enrollments" }, 401: { description: "Unauthorized" }, 403: { description: "Student role required" } },
        },
      },
      "/api/enrollments/my-courses": {
        get: {
          tags: ["Enrollments"],
          summary: "List current student's courses",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Enrollments" }, 401: { description: "Unauthorized" }, 403: { description: "Student role required" } },
        },
      },
      "/api/enrollments/{id}": {
        patch: {
          tags: ["Enrollments"],
          summary: "Update enrollment status or progress",
          security: [{ bearerAuth: [] }],
          parameters: [idParameter()],
          requestBody: requestBody("EnrollmentUpdate"),
          responses: { 200: { description: "Updated" }, 400: { description: "Invalid input" }, 404: { description: "Not found" }, 403: { description: "Admin only" } },
        },
      },
      "/api/students/my-courses": {
        get: {
          tags: ["Students"],
          summary: "List current student's courses",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Enrollments" }, 401: { description: "Unauthorized" }, 403: { description: "Student role required" } },
        },
      },
      "/api/students/history": {
        get: {
          tags: ["Students"],
          summary: "List current student's enrollment history",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Enrollment history" }, 401: { description: "Unauthorized" }, 403: { description: "Student role required" } },
        },
      },
      "/api/admin/enrollments": {
        get: {
          tags: ["Admin"],
          summary: "List enrollments for administration",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Enrollments" }, 403: { description: "Admin only" } },
        },
      },
      "/api/quizzes": {
        get: {
          tags: ["Quizzes"],
          summary: "List available quizzes without answer keys",
          responses: { 200: { description: "Quiz list" } },
        },
      },
      "/api/quizzes/{id}/submit": {
        post: {
          tags: ["Quizzes"],
          summary: "Submit quiz answers",
          parameters: [idParameter()],
          requestBody: requestBody("QuizSubmission"),
          responses: { 201: { description: "Quiz result" }, 400: { description: "Invalid input" }, 404: { description: "Quiz not found" } },
        },
      },
      "/api/quizzes/results": {
        get: {
          tags: ["Quizzes"],
          summary: "List quiz results",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Results" }, 403: { description: "Admin only" } },
        },
      },
      "/api/quizzes/results/my": {
        get: {
          tags: ["Quizzes"],
          summary: "List current student's quiz results",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Results" }, 401: { description: "Unauthorized" } },
        },
      },
      "/api/stats": {
        get: {
          tags: ["Platform"],
          summary: "Get platform statistics",
          responses: { 200: { description: "Statistics; employmentRate is null until tracked" } },
        },
      },
      "/api/admin/stats": {
        get: {
          tags: ["Admin"],
          summary: "Get platform statistics for administration",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Statistics" }, 403: { description: "Admin only" } },
        },
      },
      "/api/consultations": {
        get: {
          tags: ["Platform"],
          summary: "List consultations",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Consultations" }, 403: { description: "Admin only" } },
        },
        post: {
          tags: ["Platform"],
          summary: "Create consultation",
          requestBody: requestBody("ConsultationInput"),
          responses: { 201: { description: "Created" }, 400: { description: "Invalid input" } },
        },
      },
    },
  },
};

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = { setupSwagger, swaggerSpec };
