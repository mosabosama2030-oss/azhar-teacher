/* بنك أسئلة: اللغة الإنجليزية — الدروس الـ٢٢ التي لم يكن لها أي سؤال (استماع / Let's Talk / كتابة)
   المصدر: ENGLISH for Al-Azhar Gen Z — Preparatory Three — Student Book, Presidency of Al-Azhar Institutes.
   الدروس: U1 l2,3,5,6 — U2 l2,3,5 — U3 l2,5 — U4 l1,2,3 — U5 l1,2,5,6 — U6 l2,3,5,6 (رقم الصفحة = الصفحة المطبوعة).
   إضافة فقط: لا يُعدَّل أي سؤال موجود في بنك الإنجليزي. */
(function () {
  var Q = (window.QUIZZES = window.QUIZZES || {});
  var s = (Q.english = Q.english || {
    title: "اللغة الأجنبية", subjectId: "english",
    source: "ENGLISH for Al-Azhar Gen Z — Preparatory Three — Student Book (A-LEVEL), Presidency of Al-Azhar Institutes, First Draft Edition 2025/2026",
    questions: [], essays: []
  });

  var add = [
    /* ===== Unit 1: Personal Identity ===== */
    { type: "tf", page: 16,
      q: "In Lesson 2 (Self-Discovery), the students listen to a text about Dr. Magdi Yacoub.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.16: 'Listen to the text about Dr. Magdi Yacoub. Then, answer the following questions.'" },
    { type: "tf", page: 18,
      q: "In 'The Mirror Moment', Nour is a confident, outgoing student who loves being the centre of attention at school.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.18: 'At school, Nour stayed quiet, blending into the background. Unlike the confident, outgoing students around her, she kept to herself.'" },
    { type: "tf", page: 22,
      q: "In the conversation 'Respecting Personal Identity', respecting personal identity means understanding that we all have different experiences.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.22, Omar: 'Respecting personal identity means understanding that we all have different experiences.'" },
    { type: "tf", page: 24,
      q: "According to the writing tip in Lesson 6, a descriptive paragraph should end with the topic sentence.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.24: the paragraph starts with a Topic Sentence and finishes with an Ending Sentence." },

    /* ===== Unit 2: Communication with Family and Friends ===== */
    { type: "tf", page: 30,
      q: "In Lesson 2, Mariam says that listening is less important than talking.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.30: the statement 'Mariam believes listening is not as important as talking' is one of the False items in the True/False task." },
    { type: "tf", page: 32,
      q: "In 'The Silent Dinner', communication in Omar's family had almost disappeared because of school stress, phone distractions and arguments over small things.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.32: 'Due to school stress, phone distractions, and arguments over small things, communication had almost disappeared.'" },
    { type: "tf", page: 36,
      q: "In 'Proper Communication Skills', Naglaa says that if she and her cousin had communicated better, they would not have argued at all.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.36, Naglaa: 'Honestly, if we had communicated better, we wouldn't have argued at all.'" },

    /* ===== Unit 3: Artificial Intelligence ===== */
    { type: "tf", page: 44,
      q: "The audio in Lesson 2 says that one benefit of AI is that it gets tired quickly.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.44: 'It gets tired quickly' is a wrong choice in the listening task; the benefit given is that AI reduces human errors." },
    { type: "tf", page: 50,
      q: "In 'Talking About AI', Ali believes that AI has no limits and already understands human emotions perfectly.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.50, Ali: 'I heard that AI has limits, and understanding feelings is one of them.'" },

    /* ===== Unit 4: Screen Time ===== */
    { type: "tf", page: 60,
      q: "Experts say young people should not spend more than two hours a day on entertainment screen time.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.60: 'Experts say young people should not spend more than two hours a day on entertainment screen time.'" },
    { type: "tf", page: 62,
      q: "In the Unit 4 listening 'Smart Habits for Egypt's Smart Future', the Monorail is given as an example of a smart project in Egypt.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.62: 'Egypt is working on smart ............ like the Monorail.'" },
    { type: "tf", page: 64,
      q: "In 'Balancing Screen Time', the writer plans to use the phone for one hour after school and to turn off social media notifications while studying.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.64: 'I will only use my phone for one hour after school. I will turn off social media notifications and keep my phone away when I study.'" },

    /* ===== Unit 5: Design Thinking ===== */
    { type: "tf", page: 73,
      q: "In 'Think Like a Designer', great designers are described as people who only draw pictures and make stylish objects.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.73: 'Great designers don't just draw pictures or make stylish objects, they explore ideas from different points of view.'" },
    { type: "tf", page: 75,
      q: "In the design sprint lesson, 'ideation' means testing the finished product on customers.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.75: the matching task pairs 'ideation' with 'brainstorming or coming up with ideas', not with testing a finished product." },
    { type: "tf", page: 80,
      q: "According to Amir in 'Learning About Design Thinking', the first step is to make a prototype.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.80, Amir: 'First, you must understand the users and what they need.' The prototype comes after brainstorming." },
    { type: "tf", page: 82,
      q: "The writing task in Lesson 6 asks for a review of about 110 words describing the group's design project.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.82: 'Write a review of about (110) words describing your group's design project.'" },

    /* ===== Unit 6: Why Do We Like Stories? ===== */
    { type: "tf", page: 88,
      q: "In 'The Story That Helped Me', Ali stayed calm during the class debate because of a story he had read.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.88: the correct choice for 'What helped Ali stay calm during the debate?' is 'A story he read.'" },
    { type: "tf", page: 90,
      q: "A fable is a long historical story based on real events from the past.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.90: 'Fables: Short tales that teach a moral often with talking animals.' Historical stories are the ones based on real events from the past." },
    { type: "tf", page: 94,
      q: "In 'The Power of Stories', Amal says that even fun or fictional stories can carry deep messages.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.94, Amal: 'Our teacher reminds us that even fun or fictional stories can carry deep messages.'" },
    { type: "tf", page: 96,
      q: "In 'The Dog and his Shadow', the dog found in the end that there was another dog carrying a bigger bone.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.96: 'The dog was sad when he discovered that it was himself not another dog or bone.'" },
    /* ===== Story Time chapters (u2-l4 / u4-l4) ===== */
    { type: "tf", page: 34,
      q: "In Chapter Two of 'The School Garden Project', Zeina researched school gardens online and wrote a simple proposal before she spoke at the student council meeting.",
      options: ["صواب", "خطأ"], answer: 0,
      explain: "Book, p.34: 'She researched school gardens online and wrote a simple proposal... The next week, she showed courage by speaking at the student council meeting.'" },
    { type: "tf", page: 65,
      q: "In Chapter Four of 'The School Garden Project', when some plants did not grow well, Zeina blamed the students who had planted them.",
      options: ["صواب", "خطأ"], answer: 1,
      explain: "Book, p.65: 'When some plants didn't grow well, Zeina didn't blame anyone. Instead, she worked with the team to find solutions.'" },
    /* ===== Essay questions ===== */
    { type: "essay", page: 16,
      q: "In about 60 words, explain what 'self-discovery' means and how it can help a student become more confident. Use the ideas of Lesson 2 (Self-Discovery).",
      source: "English for Al-Azhar Gen Z, Prep 3, p.16 (Unit 1, Lesson 2)",
      format: "Short essay — explanation (about 60 words)",
      model: "Self-discovery means learning about yourself: your strengths, your weaknesses, your values and your dreams. It helps a student become more confident because he stops comparing himself with others and accepts who he is.\nIn Lesson 2, Leila says that she has gone through a lot of self-discovery this year, and that it has helped her feel more confident. Support from teachers and family also plays a big part, because people who feel accepted grow in confidence and individuality.",
      rubric: [
        { point: "Clear definition of self-discovery", mark: 2 },
        { point: "Link between self-discovery and confidence", mark: 2 },
        { point: "Correct English and suitable length", mark: 1 }
      ] },
    { type: "essay", page: 24,
      q: "Write a descriptive paragraph of about 110 words about the values you stand for. Follow the structure: topic sentence, explanation, evidence or example, ending sentence.",
      source: "English for Al-Azhar Gen Z, Prep 3, p.24 (Unit 1, Lesson 6 — This Is Me)",
      format: "Descriptive paragraph (about 110 words)",
      model: "I stand for honesty, kindness and responsibility, and these values have shaped my identity. I believe that telling the truth and caring about people build trust, and trust is the base of every good relationship. For example, I always do my homework by myself, I help my classmates when they find a lesson difficult, and I never take anything that is not mine. My teachers trust me because I keep my promises. These choices have taught me that being honest and kind is not a weakness but a real strength.\nThey will stay part of who I am, and I try to live by them every day.",
      rubric: [
        { point: "Topic sentence that states the values clearly", mark: 1 },
        { point: "Explanation with an evidence or example", mark: 2 },
        { point: "Ending sentence that refers back to the topic", mark: 1 },
        { point: "Correct English, linking words and about 110 words", mark: 1 }
      ] },
    { type: "essay", page: 36,
      q: "Write a short paragraph of about 70 words about a misunderstanding you had with a friend and how you solved it. Use the third conditional at least twice.",
      source: "English for Al-Azhar Gen Z, Prep 3, p.36 (Unit 2, Lesson 5 — Proper Communication Skills)",
      format: "Paragraph with grammar focus (third conditional)",
      model: "Last month I had a misunderstanding with my friend because I did not answer his messages. If I had answered him at once, he would not have thought that I was ignoring him. We did not speak for three days, and then we sat and talked honestly. If we had talked earlier, we would not have lost those days.\nI learned that listening first and saying what we feel calmly solves most problems, and that a real conversation can rebuild the bond.",
      rubric: [
        { point: "A clear misunderstanding and how it was solved", mark: 2 },
        { point: "Two correct third conditional sentences", mark: 2 },
        { point: "Correct English and suitable length", mark: 1 }
      ] },
    { type: "essay", page: 50,
      q: "What do Ali and Eman agree about the future of AI? Write a paragraph of about 70 words using the ideas in the conversation 'Talking About AI'.",
      source: "English for Al-Azhar Gen Z, Prep 3, p.50 (Unit 3, Lesson 5)",
      format: "Short essay — reporting ideas from a conversation",
      model: "Ali and Eman agree that AI will change many things in the future. Ali thinks that robots will be customized to help people in different ways, and that AI will be used in schools, hospitals and even at home to make life easier.\nThey also agree that AI has limits: it does not understand feelings like humans do, and it must always be controlled by people so that everyone stays safe.",
      rubric: [
        { point: "Two points of agreement reported correctly", mark: 2 },
        { point: "Mention of the limits of AI", mark: 2 },
        { point: "Correct English and suitable length", mark: 1 }
      ] },
    { type: "essay", page: 64,
      q: "Write a paragraph of about 90 words about the writer's plan in 'Balancing Screen Time': what he decided to change, and what he hopes to gain.",
      source: "English for Al-Azhar Gen Z, Prep 3, p.64 (Unit 4, Lesson 3)",
      format: "Paragraph — summary and comment",
      model: "The writer was shocked when he checked his screen time report, because he used his phone for almost six hours a day. He decided to use it for only one hour after school, to turn off social media notifications, to keep the phone away while studying, and to read a book or write in his journal before bedtime.\nHe hopes that this plan will help him sleep better, feel less stressed, and have more time for fun activities. He knows it will not be easy, but he wants to feel in control of his time.",
      rubric: [
        { point: "The problem and the reason for the change", mark: 1 },
        { point: "Three changes in the plan", mark: 2 },
        { point: "The results he hopes for", mark: 1 },
        { point: "Correct English and suitable length", mark: 1 }
      ] },
    { type: "essay", page: 73,
      q: "In about 80 words, explain what design thinking means and what skills a designer needs. Give one example of a well-designed object from the passage.",
      source: "English for Al-Azhar Gen Z, Prep 3, p.73 (Unit 5, Lesson 1 — Think Like a Designer)",
      format: "Short essay — explanation with example",
      model: "Design thinking means caring about people and imagining better solutions. A designer is an everyday problem-solver who asks: Who will use it? What do they need? How can I make it better?\nThe skills a designer needs are creativity, listening, curiosity and the ability to explore ideas from different points of view and to test simple models called prototypes. A school backpack is a good example: designing it is not only about style, but about comfort, weight, space and safety.",
      rubric: [
        { point: "Clear meaning of design thinking", mark: 2 },
        { point: "At least three designer skills", mark: 2 },
        { point: "A suitable example and correct English", mark: 1 }
      ] },
    { type: "essay", page: 82,
      q: "Write a review of about 110 words describing your group's design project. Use sequence adverbs (First, Next, Then, Finally).",
      source: "English for Al-Azhar Gen Z, Prep 3, p.82 (Unit 5, Lesson 6 — Try, Learn, and Improve)",
      format: "Review of a design project (about 110 words)",
      model: "Our group wanted to solve the problem of students forgetting their homework. Our idea is to make a colourful homework reminder chart that students can keep in their desks.\nFirst, we defined the problem and asked our classmates about the homework they forget most. Next, we brainstormed many ideas and chose the chart because it is practical and cheap. Then, we made a prototype and gave it to a group of students to use for one week. Finally, we will ask for feedback from the students and the teachers: if they like it, we will print more charts, and if they do not, we will change the design or add space for parents' notes.",
      rubric: [
        { point: "The problem and the idea or solution", mark: 2 },
        { point: "How the idea was tested and the feedback", mark: 1 },
        { point: "Correct use of sequence adverbs", mark: 1 },
        { point: "Correct English and about 110 words", mark: 1 }
      ] },
    { type: "essay", page: 96,
      q: "Write your own short story of about 100 words with a moral. Follow the writing tip: a beginning that introduces the setting and characters, a middle that shows the problem, and an ending that solves it.",
      source: "English for Al-Azhar Gen Z, Prep 3, p.96 (Unit 6, Lesson 6 — My Own Story)",
      format: "Story writing (about 100 words) with a moral",
      model: "One morning, a young farmer found a bag of gold coins near the river. He hid it under his bed and told no one. That night he could not sleep; he kept getting up to check the bag, and he became afraid of everyone around him. After a week he was tired and unhappy, so he took the bag to the village chief and asked him to find its owner. When the owner came and thanked him, the farmer slept peacefully for the first time.\nMoral: honesty brings peace of mind, while hidden wealth brings fear.",
      rubric: [
        { point: "Beginning, middle and ending are clear", mark: 2 },
        { point: "A clear moral or message at the end", mark: 1 },
        { point: "Sequence words and simple clear language", mark: 1 },
        { point: "Correct English and about 100 words", mark: 1 }
      ] }
  ];

  s.questions = (s.questions || []).concat(add.filter(function (x) { return x.type !== "essay"; }));
  s.essays = (s.essays || []).concat(add.filter(function (x) { return x.type === "essay"; }));
})();
