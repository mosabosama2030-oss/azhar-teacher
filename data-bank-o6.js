/* بنك أسئلة: اللغة الأجنبية — الوحدة السادسة (Artificial Intelligence)، ص ١١٤–١٣٨.
   المصدر: ENGLISH for Al-Azhar Gen Z — Preparatory Three — Student Book (A-LEVEL), Presidency of Al-Azhar Institutes, First Draft Edition 2025/2026
   كل سؤال بنص الصفحة اللي اتكتب منها. حدود الترم الأول غير معلنة في أي مستند رسمي، فالبنك موسوم كجزء من الكتاب كله. */
(function () {
  var Q = (window.QUIZZES = window.QUIZZES || {});
  var s = (Q.english = Q.english || {
    title: "اللغة الأجنبية", subjectId: "english",
    source: "ENGLISH for Al-Azhar Gen Z — Preparatory Three — Student Book (A-LEVEL), Presidency of Al-Azhar Institutes, First Draft Edition 2025/2026",
    questions: []
  });
  var add = [
    {
      q: "The article says AI is often compared to:",
      options: ["a human brain", "a digital assistant", "a factory machine", "the human brain"],
      answer: 1,
      page: "ص ١١٦",
      explain: "الكتاب: «Artificial Intelligence (AI) is transforming the way we live and work. Often compared to a digital assistant, AI performs tasks once thought possible only for humans.»"
    },
    {
      q: "Narrow AI, also known as Weak AI, is:",
      options: ["able to think like a person across many areas", "still only a future idea", "designed for specific jobs", "a type of robot that moves and talks"],
      answer: 2,
      page: "ص ١١٦",
      explain: "الكتاب: «Narrow AI, also known as Weak AI, is designed for specific jobs. Think of tools like Siri or Alexa—they can answer questions and set reminders but can’t carry on long conversations like a human.»"
    },
    {
      q: "General AI is described in the article as:",
      options: ["already used in every phone", "a tool that sets reminders", "a voice assistant", "still something for the future"],
      answer: 3,
      page: "ص ١١٦",
      explain: "الكتاب: «General AI, on the other hand, is still something for the future. It would be an AI that thinks and understands like a person.»"
    },
    {
      q: "How does the article explain facial recognition on phones?",
      options: ["AI learns by processing data over time.", "The phone stores a photo of your face and compares it", "A human checks every photo.", "The phone compares your face to a password."],
      answer: 0,
      page: "ص ١١٧",
      explain: "الكتاب: «This is how your phone can unlock using facial recognition—AI learns by processing data over time.»"
    },
    {
      q: "The article concludes that AI is:",
      options: ["only useful for scientists", "becoming an essential part of our daily lives", "going to disappear soon", "a technology that will replace humans"],
      answer: 1,
      page: "ص ١١٧",
      explain: "الكتاب: «In conclusion, AI is becoming an essential part of our daily lives. As technology continues to evolve, the possibilities for AI seem endless.»"
    },
    {
      q: "A fact is defined in the book as:",
      options: ["a statement of belief that someone holds strongly", "an emotional opinion", "a statement that can be proven true or false", "a statement of belief that may or may not be supported by facts"],
      answer: 2,
      page: "ص ١١٧",
      explain: "الكتاب: «Fact: A statement that can be proven true or false.»"
    },
    {
      q: "An opinion is defined in the book as:",
      options: ["a statement that can be proven true or false easily always", "a neutral, objective sentence in the paragraph only always", "a sentence that can be proven true by facts easily always", "a statement of belief that may or may not be supported by facts"],
      answer: 3,
      page: "ص ١١٧",
      explain: "الكتاب: «Opinion: A statement of belief that may or may not be supported by facts but cannot be proven.»"
    },
    {
      q: "Facts usually use:",
      options: ["neutral, objective words", "emotional or subjective language", "questions and exclamations in writing", "personal beliefs and feelings"],
      answer: 0,
      page: "ص ١١٧",
      explain: "الكتاب في جدول Facts vs. Opinions: «Fact — Language: Uses neutral, objective words. Opinion — Often uses emotional or subjective language.»"
    },
    {
      q: "The word “AI” is defined in the book as:",
      options: ["a computer program that stores data and photos and videos for you", "technology that helps computers act smart, like humans", "a type of mobile phone", "computer programs that try to work like the human brain to solve problems"],
      answer: 1,
      page: "ص ١١٤",
      explain: "الكتاب: تعريف AI: «Technology that helps computers act smart, like … .»"
    },
    {
      q: "Machine learning is:",
      options: ["a machine that teaches students in the classroom too", "a program that fixes computers and their problems too", "a way for computers to get better by learning from examples", "a method that recognises patterns in the data only too"],
      answer: 2,
      page: "ص ١١٥",
      explain: "الكتاب: تعريف machine learning: «A way for … to get better by learning from examples.»"
    },
    {
      q: "Neural networks are:",
      options: ["networks that connect many computers to the internet at home", "programs that store phone numbers", "the foundation of deep learning, which helps AI recognise complex patterns", "computer programs that try to work like the human brain"],
      answer: 3,
      page: "ص ١١٥",
      explain: "الكتاب: تعريف neural networks: «Computer programs that try to work like the … to solve problems.»"
    },
    {
      q: "The word “advancement” means:",
      options: ["a new development or step forward", "an old tradition", "a type of task", "a change in how it works"],
      answer: 0,
      page: "ص ١١٥",
      explain: "الكتاب: تعريف advancement: «A new … or step forward.»"
    },
    {
      q: "Adverbial clauses of manner describe:",
      options: ["why something happened", "how something is done", "when something happened", "who did the action in the sentence"],
      answer: 1,
      page: "ص ١١٨",
      explain: "الكتاب: «Adverbial clauses of manner: They describe how something is done, indicating the way or method in which an action is performed. Example: “He runs as if he were in a race.”»"
    },
    {
      q: "Which words introduce an adverbial clause of manner?",
      options: ["although, even though, though", "because, since, if and when", "as, as if, as though, like", "who, which, that, whose and whom"],
      answer: 2,
      page: "ص ١١٨",
      explain: "الكتاب: «Adverbial clauses of manner … Key Words: as, as if, as though, like.»"
    },
    {
      q: "“Although it was raining, they went for a walk.” The clause is one of:",
      options: ["manner of doing it", "condition", "reason or cause", "contrast"],
      answer: 3,
      page: "ص ١١٨",
      explain: "الكتاب: «Adverbial clauses of contrast: They show an unexpected or opposite relationship between two ideas. Example: “Although it was raining, they went for a walk.”»"
    },
    {
      q: "“She acted as if she had never seen him before.” This is an adverbial clause of:",
      options: ["manner", "contrast", "place and direction", "condition"],
      answer: 0,
      page: "ص ١١٩",
      explain: "الكتاب في تدريب التمييز بين manner وcontrast: «She acted as if she had never seen him before.» — صيغة as if تدل على الطريقة (manner)."
    },
    {
      q: "An adverbial clause is:",
      options: ["an independent clause that can stand alone as a full sentence by itself", "a dependent clause that cannot stand alone as a complete sentence", "a phrase without a verb", "an independent clause that can exist alone as a full sentence with a subject"],
      answer: 1,
      page: "ص ١٢٦",
      explain: "الكتاب: «Adverbial clause (also called an adverb clause): A dependent clause that cannot stand alone as a complete sentence.» ومثاله: «Incorrect: “Because she was tired.” Correct: “She went to bed early because she was tired.”»"
    },
    {
      q: "Adverbial clauses often begin with subordinating conjunctions such as:",
      options: ["and, but, or, so", "who, which, that", "because, if, although, when, and since", "as, as if, as though, and like, which introduce manner"],
      answer: 2,
      page: "ص ١٢٦",
      explain: "الكتاب: «Adverbial clauses often begin with subordinating conjunctions like because, if, although, when, and since.»"
    },
    {
      q: "A product review is:",
      options: ["a list of prices and a description of the company that made it and sold it", "a description of the company", "a mind map that shows the main branches of an app's features and design", "an evaluation of a product's key features, strengths, and weaknesses"],
      answer: 3,
      page: "ص ١٢٠",
      explain: "الكتاب: «A product review is an evaluation of a product’s key features, strengths, and weaknesses. It helps users decide if they want to use or buy it.»"
    },
    {
      q: "In app reviews, “User Interface (UI)” means:",
      options: ["how easy it is to navigate and use", "the speed of the app on your phone", "the price of the app in the store", "the look of the app and its colours"],
      answer: 0,
      page: "ص ١٢٠",
      explain: "الكتاب: «User Interface (UI): How easy it is to navigate and use.»"
    },
    {
      q: "In app reviews, “Functionality” means:",
      options: ["the colours, the layout and the icons of the app", "what tasks or features the app provides", "how stable the app is", "how satisfying or easy the app is to use over a long time"],
      answer: 1,
      page: "ص ١٢٠",
      explain: "الكتاب: «Functionality: What tasks or features the app provides (e.g., messaging, music streaming, editing, products).»"
    },
    {
      q: "A “sensor” is:",
      options: ["a program that translates languages", "a virtual classroom", "a device that detects or senses things like light, sound, or movement", "a person who helps someone learn or understand a subject better after school"],
      answer: 2,
      page: "ص ١٢٢",
      explain: "الكتاب: تعريف sensor: «A device that … or senses things like light, sound, or movement.»"
    },
    {
      q: "Something “virtual” happens:",
      options: ["in a classroom only, never at home or online", "in a classroom with a teacher and other students", "in a hospital, a clinic or a school classroom", "online or on a computer, not in person"],
      answer: 3,
      page: "ص ١٢٣",
      explain: "الكتاب: تعريف virtual: «Something that happens … or on a computer, not in person.»"
    },
    {
      q: "A “tutor” is:",
      options: ["a person who helps someone learn or understand a subject better", "a computer that marks exams", "a program on your phone or device that responds when you talk to it", "a type of sensor"],
      answer: 0,
      page: "ص ١٢٣",
      explain: "الكتاب: تعريف tutor: «A person who helps someone learn or … a subject better.»"
    },
    {
      q: "“Ethical” means:",
      options: ["doing what is fast and cheap", "doing what is right and good", "doing what is popular", "treating everyone equally"],
      answer: 1,
      page: "ص ١٢٣",
      explain: "الكتاب: تعريف ethical: «Doing what is … and good.»"
    },
    {
      q: "According to the article, AI raises ethical issues especially about:",
      options: ["homework and exams at school", "sports and health care for everyone", "privacy and decision-making", "fairness, privacy and the way decisions are made"],
      answer: 2,
      page: "ص ١٢٥",
      explain: "الكتاب: «There are also ethical issues about how we use AI, especially regarding privacy and decision-making.»"
    },
    {
      q: "The article says new jobs will need skills that machines cannot easily do, such as:",
      options: ["typing, filing, copying and answering the telephone", "driving, lifting, and building", "reading, writing, counting and following clear instructions", "creativity, critical thinking, and emotional skills"],
      answer: 3,
      page: "ص ١٢٥",
      explain: "الكتاب: «We must prepare for new jobs that need creativity, critical thinking, and emotional skills—things that machines cannot easily do.»"
    },
    {
      q: "A “voice assistant” is:",
      options: ["a program on your phone or device that responds when you talk to it", "a person who answers phone calls", "a type of reminder", "an application on a computer or phone that helps you do one job well"],
      answer: 0,
      page: "ص ١٣٠",
      explain: "الكتاب: تعريف voice assistant: «A … on your phone or device that responds when you talk to it.»"
    },
    {
      q: "To “diagnose” means:",
      options: ["to treat a patient", "to find out what is wrong or the cause of a problem", "to record a voice", "to look carefully at something so you understand it better"],
      answer: 1,
      page: "ص ١٣١",
      explain: "الكتاب: تعريف diagnose: «To find out what is wrong or the … of a problem.»"
    },
    {
      q: "Parentheses are used in writing to:",
      options: ["end a sentence", "replace a comma", "add extra information without interrupting the main idea", "give the author's last name and the publication year after a quotation"],
      answer: 2,
      page: "ص ١٣٥",
      explain: "الكتاب: «Parentheses are used to add extra information to a sentence without interrupting the main idea.»"
    },
    {
      q: "When citing a source in parentheses, the book says to include:",
      options: ["the page number only, never the author's name or year", "the book's title and price", "the title of the book, the page number and the date you read it", "the author's last name and the publication year"],
      answer: 3,
      page: "ص ١٣٥",
      explain: "الكتاب: «When citing a source, include only the author’s last name and the publication year.»"
    },
  ];
  s.questions = s.questions.concat(add);
})();
