const quizzes = [
  {
    id: 1,
    title: "Frontend asoslari bo‘yicha tezkor test",
    category: "Dasturlash",
    difficulty: "Boshlang‘ich",
    durationMinutes: 8,
    questions: [
      { id: 101, question: "React komponentida holatni boshqarish uchun qaysi hook ishlatiladi?", options: ["useEffect", "useState", "useRef", "useMemo"], correctIndex: 1, explanation: "useState reaktiv holat saqlaydi." },
      { id: 102, question: "Yangi ma’lumot yaratish uchun odatda qaysi HTTP metodi ishlatiladi?", options: ["GET", "POST", "DELETE", "HEAD"], correctIndex: 1, explanation: "POST yangi resurs yaratadi." },
      { id: 103, question: "Flexboxda asosiy o‘qda markazlash uchun?", options: ["align-items", "justify-content", "flex-wrap", "display"], correctIndex: 1, explanation: "justify-content asosiy o‘qda joylashtiradi." },
      { id: 104, question: "Massivni o‘zgartirib yangi massiv qaytaruvchi metod?", options: ["forEach", "filter", "map", "find"], correctIndex: 2, explanation: "map yangi massiv qaytaradi." },
      { id: 105, question: "Semantik HTML5 tegi qaysi?", options: ["div", "span", "article", "b"], correctIndex: 2, explanation: "article mustaqil kontentni bildiradi." },
    ],
  },
];

const results = [];
const { validateQuizSubmission } = require("../validations/quizValidation");

exports.getAll = async (req, res) => {
  const data = quizzes.map((quiz) => ({
    ...quiz,
    questions: quiz.questions.map(({ correctIndex, explanation, ...question }) => question),
  }));
  res.status(200).json(data);
};

exports.submit = async (req, res) => {
  const { error, value } = validateQuizSubmission(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const quiz = quizzes.find((item) => String(item.id) === String(req.params.id));
  if (!quiz) return res.status(404).json({ message: "Test topilmadi" });

  const breakdown = quiz.questions.map((question) => {
    const selectedIndex = value.answers[question.id];
    const isCorrect = selectedIndex === question.correctIndex;
    return {
      questionId: question.id,
      question: question.question,
      options: question.options,
      selectedIndex: selectedIndex ?? null,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation || "",
    };
  });
  const correctCount = breakdown.filter((item) => item.isCorrect).length;
  const percentage = Math.round((correctCount / quiz.questions.length) * 100);
  const result = {
    id: results.length + 1,
    quizId: quiz.id,
    quizTitle: quiz.title,
    userId: req.user?.id || null,
    studentName: value.studentName || req.user?.fullName || "Mehmon",
    correctCount,
    total: quiz.questions.length,
    percentage,
    timeSpentSeconds: value.timeSpentSeconds || 0,
    completedAt: new Date().toISOString().slice(0, 10),
  };
  results.unshift(result);
  res.status(201).json({ ...result, breakdown });
};

exports.getAllResults = async (req, res) => {
  res.status(200).json(results);
};

exports.getMyResults = async (req, res) => {
  res.status(200).json(results.filter((item) => item.userId === req.user.id));
};
