const { randomBytes } = require("crypto");
const { sequelize, User, Teacher, Category, Course, Lesson } = require("../models");

const categories = [
  {
    name: "Dasturlash",
    description: "Veb, mobil va dasturiy mahsulotlar yaratish.",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Dizayn",
    description: "Raqamli mahsulotlar va vizual kommunikatsiya dizayni.",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Tillar",
    description: "Ingliz tili va xalqaro imtihonlarga tayyorgarlik.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Data va sun'iy intellekt",
    description: "Ma'lumotlar tahlili va sun'iy intellekt asoslari.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Marketing",
    description: "Raqamli marketing, kontent va reklama strategiyalari.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  },
];

const teachers = [
  {
    username: "bilimhub_teacher_akmal",
    email: "akmal.rakhimov@bilimhub.uz",
    fullName: "Akmal Rakhimov",
    phone: "+998900000101",
    specialization: "Veb dasturlash",
    experience: "8 yil",
    bio: "Zamonaviy veb-ilovalar va dasturiy arxitektura bo'yicha amaliy tajribaga ega mentor.",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
  },
  {
    username: "bilimhub_teacher_mohira",
    email: "mohira.islomova@bilimhub.uz",
    fullName: "Mohira Islomova",
    phone: "+998900000102",
    specialization: "UI/UX va grafik dizayn",
    experience: "6 yil",
    bio: "Foydalanuvchiga qulay raqamli mahsulotlar va brend identifikatsiyasi bo'yicha dizayner.",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
  },
  {
    username: "bilimhub_teacher_sardor",
    email: "sardor.ergashev@bilimhub.uz",
    fullName: "Sardor Ergashev",
    phone: "+998900000103",
    specialization: "Ingliz tili va data tahlili",
    experience: "7 yil",
    bio: "Ingliz tili o'qituvchisi va ma'lumotlar tahlili bo'yicha amaliyotchi mutaxassis.",
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80",
  },
];

const courses = [
  {
    title: "Frontend dasturlash: HTML, CSS va JavaScript",
    description: "Noldan boshlab moslashuvchan veb-sahifalar yarating, JavaScript asoslarini o'rganing va yakuniy portfolio loyihasini tayyorlang.",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    price: 590000,
    duration: "12 hafta",
    level: "Boshlang'ich",
    category: "Dasturlash",
    teacher: "bilimhub_teacher_akmal",
    modules: ["HTML hujjat tuzilishi", "CSS va sahifa maketi", "Moslashuvchan dizayn", "JavaScript asoslari", "DOM va hodisalar", "Portfolio loyihasi"],
  },
  {
    title: "React va zamonaviy veb-ilovalar",
    description: "React komponentlari, holat boshqaruvi, marshrutlash va API bilan ishlashni o'rganib, to'liq ishlaydigan SPA yarating.",
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1200&q=80",
    price: 750000,
    duration: "10 hafta",
    level: "O'rta",
    category: "Dasturlash",
    teacher: "bilimhub_teacher_akmal",
    modules: ["Komponentlar va JSX", "Props va state", "React hooks", "React Router", "REST API integratsiyasi", "Yakuniy loyiha"],
  },
  {
    title: "Node.js va PostgreSQL backend dasturlash",
    description: "Express API, PostgreSQL ma'lumotlar bazasi, autentifikatsiya va amaliy backend arxitekturasini bir loyiha orqali o'zlashtiring.",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
    price: 790000,
    duration: "12 hafta",
    level: "O'rta",
    category: "Dasturlash",
    teacher: "bilimhub_teacher_akmal",
    modules: ["Node.js muhiti", "Express marshrutlari", "SQL va PostgreSQL", "Sequelize modellari", "JWT autentifikatsiyasi", "API loyihasi"],
  },
  {
    title: "Python dasturlash asoslari",
    description: "Python sintaksisi, funksiyalar, ma'lumotlar tuzilmalari va fayllar bilan ishlashni sodda amaliy mashqlar bilan o'rganing.",
    image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=80",
    price: 520000,
    duration: "9 hafta",
    level: "Boshlang'ich",
    category: "Dasturlash",
    teacher: "bilimhub_teacher_sardor",
    modules: ["Python va o'zgaruvchilar", "Shartlar va sikllar", "Funksiyalar", "Ro'yxat va lug'atlar", "Fayllar bilan ishlash", "Amaliy mini-loyiha"],
  },
  {
    title: "Ma'lumotlar tahlili: Python va vizualizatsiya",
    description: "Jadvalli ma'lumotlarni tozalash, tahlil qilish va tushunarli grafiklar orqali xulosalarni taqdim etishni o'rganing.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    price: 820000,
    duration: "11 hafta",
    level: "O'rta",
    category: "Data va sun'iy intellekt",
    teacher: "bilimhub_teacher_sardor",
    modules: ["Tahlil uchun Python", "NumPy asoslari", "Pandas jadvallari", "Ma'lumotlarni tozalash", "Grafiklar va hikoya", "Tahliliy loyiha"],
  },
  {
    title: "UI/UX dizayn va Figma",
    description: "Foydalanuvchi tadqiqoti, axborot arxitekturasi, wireframe va Figma prototiplari orqali qulay interfeyslar yarating.",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80",
    price: 640000,
    duration: "10 hafta",
    level: "Boshlang'ich",
    category: "Dizayn",
    teacher: "bilimhub_teacher_mohira",
    modules: ["UX tadqiqot asoslari", "Foydalanuvchi oqimlari", "Wireframe yaratish", "Figma komponentlari", "Interaktiv prototip", "Portfolio taqdimoti"],
  },
  {
    title: "Grafik dizayn va vizual identifikatsiya",
    description: "Rang, tipografika va kompozitsiya tamoyillaridan foydalanib, brend uchun izchil vizual materiallar tayyorlang.",
    image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
    price: 610000,
    duration: "8 hafta",
    level: "Boshlang'ich",
    category: "Dizayn",
    teacher: "bilimhub_teacher_mohira",
    modules: ["Dizayn tamoyillari", "Ranglar va tipografika", "Kompozitsiya", "Logo eskizlari", "Brend qo'llanmasi", "Yakuniy taqdimot"],
  },
  {
    title: "Ingliz tili: kundalik muloqot",
    description: "Lug'at boyligi, tinglab tushunish va kundalik vaziyatlarda ishonch bilan gapirish ko'nikmalarini rivojlantiring.",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80",
    price: 480000,
    duration: "12 hafta",
    level: "Boshlang'ich",
    category: "Tillar",
    teacher: "bilimhub_teacher_sardor",
    modules: ["Tanishuv va kundalik iboralar", "Savol berish", "Asosiy zamonlar", "Tinglab tushunish", "Suhbat amaliyoti", "Og'zaki loyiha"],
  },
  {
    title: "IELTS imtihoniga tayyorgarlik",
    description: "IELTS Listening, Reading, Writing va Speaking bo'limlari uchun strategiyalar, mashqlar va individual tahlil bilan tayyorlaning.",
    image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80",
    price: 890000,
    duration: "14 hafta",
    level: "Yuqori",
    category: "Tillar",
    teacher: "bilimhub_teacher_sardor",
    modules: ["IELTS formati va reja", "Listening strategiyalari", "Reading vaqt boshqaruvi", "Writing Task 1", "Writing Task 2 va Speaking", "To'liq sinov imtihoni"],
  },
  {
    title: "Raqamli marketing va kontent strategiyasi",
    description: "Auditoriyani aniqlash, kontent reja tuzish, reklama kampaniyalarini o'lchash va natijalarni tahlil qilishni o'rganing.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    price: 680000,
    duration: "9 hafta",
    level: "O'rta",
    category: "Marketing",
    teacher: "bilimhub_teacher_sardor",
    modules: ["Marketing strategiyasi", "Auditoriya va taklif", "Kontent rejalashtirish", "Ijtimoiy tarmoqlar", "Reklama va analitika", "Kampaniya loyihasi"],
  },
];

async function findOrCreateTeacher(data, transaction, created) {
  let user = await User.findOne({ where: { username: data.username }, transaction });

  if (user && user.role !== "teacher") {
    throw new Error(`Seed username ${data.username} belongs to a non-teacher account; no existing data was changed`);
  }

  if (!user) {
    user = await User.findOne({ where: { email: data.email }, transaction });
    if (user && user.role !== "teacher") {
      throw new Error(`Seed email ${data.email} belongs to a non-teacher account; no existing data was changed`);
    }
  }

  if (!user) {
    user = await User.create({
      fullName: data.fullName,
      username: data.username,
      email: data.email,
      phone: data.phone,
      password: randomBytes(32).toString("hex"),
      role: "teacher",
      isActive: true,
    }, { transaction });
    created.users += 1;
  }

  const [teacher, wasCreated] = await Teacher.findOrCreate({
    where: { userId: user.id },
    defaults: {
      userId: user.id,
      bio: data.bio,
      specialization: data.specialization,
      experience: data.experience,
      photo: data.photo,
    },
    transaction,
  });

  if (wasCreated) created.teachers += 1;
  return teacher;
}

async function seedCourses() {
  const created = { users: 0, teachers: 0, categories: 0, courses: 0, lessons: 0 };

  await sequelize.transaction(async (transaction) => {
    const categoryRecords = new Map();
    for (const data of categories) {
      const [category, wasCreated] = await Category.findOrCreate({
        where: { name: data.name },
        defaults: data,
        transaction,
      });
      if (wasCreated) created.categories += 1;
      categoryRecords.set(data.name, category);
    }

    const teacherRecords = new Map();
    for (const data of teachers) {
      teacherRecords.set(
        data.username,
        await findOrCreateTeacher(data, transaction, created)
      );
    }

    for (const data of courses) {
      const category = categoryRecords.get(data.category);
      const teacher = teacherRecords.get(data.teacher);
      const [course, wasCreated] = await Course.findOrCreate({
        where: { title: data.title },
        defaults: {
          title: data.title,
          description: data.description,
          image: data.image,
          price: data.price,
          duration: data.duration,
          level: data.level,
          categoryId: category.id,
          teacherId: teacher.id,
          isPublished: true,
        },
        transaction,
      });
      if (wasCreated) created.courses += 1;

      const lessonCount = await Lesson.count({
        where: { courseId: course.id },
        transaction,
      });
      if (lessonCount === 0) {
        await Lesson.bulkCreate(
          data.modules.map((title, index) => ({
            courseId: course.id,
            title,
            description: "",
            videoUrl: "",
            order: index + 1,
          })),
          { transaction }
        );
        created.lessons += data.modules.length;
      }
    }
  });

  return created;
}

(async () => {
  try {
    await sequelize.authenticate();
    const created = await seedCourses();
    console.log("Course seed completed:", JSON.stringify(created));
    console.log(`Seed catalog contains ${courses.length} course definitions; existing records were preserved.`);
  } catch (error) {
    console.error("Course seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
