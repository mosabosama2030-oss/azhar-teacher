/* بنك أسئلة: مادة Advanced (المستوى الرفيع) — من كتاب التدريبات الرسمي، الوحدة السادسة «Artificial Intelligence»، ٣١ ديسمبر ٢٠٢٦.
   المصدر: «ENGLISH for Al-Azhar — Practice Book, Units 5-8 (G09_PB_5-8-2025)»، قطاع المعاهد الأزهرية.
   التحقق: صفحات ١٠١، ١٠٢، ١٠٣، ١٠٤، ١٠٥ قُرئت كصور من الكتاب نفسه، ورقم الصفحة المطبوعة هو المرجع.
   الدرس الأول (ص ١٠١–١٠٥) مكتمل هنا؛ الدرسان الثاني والثالث يُضافان في دفعة لاحقة.
   الصح/خطأ في questions، والمقالي في essays بنموذج إجابة وrubric مجموعه ٥. */
(function () {
  var Q = (window.QUIZZES = window.QUIZZES || {});
  var t = (Q.advanced_pb = Q.advanced_pb || {
    title: "المستوى الرفيع — كتاب التدريبات",
    subjectId: "advanced",
    source: "ENGLISH for Al-Azhar — Practice Book, Units 5-8، قطاع المعاهد الأزهرية"
  });
  t.questions = t.questions || [];
  t.essays = t.essays || [];
  var SRC = "ENGLISH for Al-Azhar — Practice Book, Units 5-8، قطاع المعاهد الأزهرية";

  function q(o) {
    o.source = SRC + " — ص " + o.page;
    t.questions.push(o);
  }
  function e(o) {
    o.type = "essay";
    o.source = SRC + " — ص " + o.page;
    t.essays.push(o);
  }

  /* ---- الدرس الأول: Exploring AI Technologies (ص ١٠١–١٠٥) ---- */
  /* تدريب ١: اختيار الإجابة الصحيحة (ص ١٠١) */
  q({ q: "The invention of robots is a major …………………… in technology.",
      options: ["process", "advancement", "material", "connection"], answer: 1, page: "١٠١",
      explain: "الكتاب (ص ١٠١) تدريب ١ (١): «a major advancement in technology» — الإجابة B." });
  q({ q: "Machine learning is a system that helps computers …………………… patterns.",
      options: ["recognize", "replace", "describe", "divide"], answer: 0, page: "١٠١",
      explain: "الكتاب (ص ١٠١) تدريب ١ (٢): «helps computers recognize patterns» — الإجابة A." });
  q({ q: "A simple …………………… like sorting emails can be automated using AI.",
      options: ["task", "object", "program", "idea"], answer: 0, page: "١٠١",
      explain: "الكتاب (ص ١٠١) تدريب ١ (٣): «A simple task like sorting emails» — الإجابة A." });
  q({ q: "AI has the ability to …………………… industries like healthcare and education.",
      options: ["transform", "delay", "combine", "separate"], answer: 0, page: "١٠١",
      explain: "الكتاب (ص ١٠١) تدريب ١ (٤): «AI has the ability to transform industries» — الإجابة A." });
  q({ q: "…………………… is a part of AI that mimics how the human brain works.",
      options: ["Neural networks", "Experiment", "Program", "Innovation"], answer: 0, page: "١٠١",
      explain: "الكتاب (ص ١٠١) تدريب ١ (٥): Neural networks هي التي تحاكي عمل الدماغ — الإجابة A." });
  q({ q: "…………………… is used to teach computers how to learn from experience.",
      options: ["Machine learning", "Programming", "Data entry", "Communication"], answer: 0, page: "١٠١",
      explain: "الكتاب (ص ١٠١) تدريب ١ (٦): Machine learning تُستخدم لتعليم الحاسوب التعلم من الخبرة — الإجابة A." });

  /* تدريب ٢: إكمال الفراغات بكلمات معطاة (ص ١٠٢) */
  q({ q: "…………………… is a branch of technology that allows computers to think and act like humans.",
      options: ["AI", "A task", "Machine learning", "Data entry"], answer: 0, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٢ (١): AI is a branch of technology that allows computers to think and act like humans." });
  q({ q: "Scientists use …………………… to help computers learn from examples and improve over time.",
      options: ["machine learning", "a neutral network", "data entry", "programming"], answer: 0, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٢ (٢): Scientists use machine learning to help computers learn from examples." });
  q({ q: "One …………………… of AI is to help doctors identify diseases faster.",
      options: ["task", "advancement", "sensor", "stereotype"], answer: 0, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٢ (٣): One task of AI is to help doctors identify diseases faster." });
  q({ q: "…………………… are computer systems designed to work like the human brain.",
      options: ["Neural networks", "Virtual tutors", "Sensors", "Processes"], answer: 0, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٢ (٤): Neural networks are computer systems designed to work like the human brain." });
  q({ q: "Technology has the power to …………………… our daily lives and make tasks easier.",
      options: ["transform", "delay", "divide", "replace"], answer: 0, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٢ (٥): Technology has the power to transform our daily lives and make tasks easier." });
  q({ q: "AI can …………………… faces in photos and match them to a database.",
      options: ["recognize", "transform", "replace", "describe"], answer: 0, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٢ (٦): AI can recognize faces in photos and match them to a database." });

  /* تدريب ٣: جمل الحال Adverbial clause of manner (ص ١٠٢–١٠٣) */
  q({ q: "Which of the following sentences contains an adverbial clause of manner?",
      options: ["I left early because it was raining.", "She sings as if she were a professional.", "We went to the park after lunch.", "He stayed home while I went shopping."], answer: 1, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٣ (١): «She sings as if she were a professional» فيها جملة حال بـ as if — الإجابة B." });
  q({ q: "Complete the sentence with an adverbial clause of manner: He acted …………………… .",
      options: ["although he knew better than that", "as though he had never been there before", "because it was necessary for him to act", "after we arrived at the school that day"], answer: 1, page: "١٠٢",
      explain: "الكتاب (ص ١٠٢) تدريب ٣ (٢): «as though he had never been there before» هي جملة الحال — الإجابة B." });
  q({ q: "In \"The teacher explained the problem as though it were simple\", the adverbial clause of manner is …………………… .",
      options: ["The teacher explained", "the problem", "as though it were simple", "explained the problem"], answer: 2, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٣ (٣): جملة الحال هي «as though it were simple» — الإجابة C." });
  q({ q: "Which word is commonly used in adverbial clauses of manner?",
      options: ["although", "as if", "before", "since"], answer: 1, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٣ (٤): as if من أدوات جمل الحال — الإجابة B." });
  q({ q: "Which sentence uses an adverbial clause of manner correctly?",
      options: ["He cleaned the room because he was asked to.", "She danced as if no one were watching.", "They left after the meeting ended.", "I will call you whenever I arrive."], answer: 1, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٣ (٥): «She danced as if no one were watching» — الإجابة B." });
  q({ q: "Adverbial clauses of manner typically answer the question …………………… .",
      options: ["Where?", "How?", "When?", "Why?"], answer: 1, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٣ (٦): جملة الحال تجيب عن How — الإجابة B." });

  /* تدريب ٤: تصحيح الخطأ (ص ١٠٣) */
  q({ q: "In \"He spoke like he knows everything\", the correct form is …………………… .",
      options: ["as if he knew everything", "like he knew everything", "as if he knows everything", "as he knew everything"], answer: 0, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٤ (١): الصواب استخدام as if مع الماضي «as if he knew everything»." });
  q({ q: "In \"They work like if they don't need any rest\", the correct form is …………………… .",
      options: ["as if they didn't need any rest", "like if they didn't need rest", "as they don't need any rest", "as if they don't needed rest"], answer: 0, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٤ (٣): like if خطأ، والصواب as if مع الماضي «as if they didn't need any rest»." });
  q({ q: "In \"He smiled as though he is nervous\", the correct word is …………………… .",
      options: ["were", "is", "was being", "has been"], answer: 0, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٤ (٤): بعد as though نستخدم were في هذا التركيب — «as though he were nervous»." });
  q({ q: "In \"The cat jumped as if it is a tiger\", the correct word is …………………… .",
      options: ["were", "is", "has been", "will be"], answer: 0, page: "١٠٣",
      explain: "الكتاب (ص ١٠٣) تدريب ٤ (٦): الصواب «as if it were a tiger»." });

  /* تدريب ٥: القراءة (ص ١٠٤) */
  q({ q: "According to the passage, neural networks help AI …………………… .",
      options: ["store data", "learn from data", "create images", "manage money"], answer: 1, page: "١٠٤",
      explain: "الكتاب (ص ١٠٤) تدريب ٥ (٤): Neural networks help AI learn from data — الإجابة B، والنص: «These systems learn from data and get better over time»." });
  q({ q: "In the passage, the pronoun \"it\" in \"it also brings up questions\" refers to …………………… .",
      options: ["AI", "work", "job", "finance"], answer: 0, page: "١٠٤",
      explain: "الكتاب (ص ١٠٤) تدريب ٥ (٥): it refers to AI — الإجابة A." });
  q({ q: "According to the passage, AI is used in fields like …………………… .",
      options: ["healthcare, education, and finance", "industry, agriculture, and trade", "sports, music, and painting", "travel, tourism, and hotels"], answer: 0, page: "١٠٤",
      explain: "الكتاب (ص ١٠٤): «AI is used in fields like healthcare, education, and finance to make work faster and cheaper»." });
  q({ q: "According to the passage, doctors benefit from AI because it helps them …………………… .",
      options: ["diagnose diseases", "write their reports", "teach their students", "manage their clinics"], answer: 0, page: "١٠٤",
      explain: "الكتاب (ص ١٠٤): «helping doctors diagnose diseases»." });
  q({ q: "According to the passage, the questions that AI brings up are about …………………… .",
      options: ["its effect on jobs and society", "the price of the new computers", "the number of the programmers", "the speed of the internet connection"], answer: 0, page: "١٠٤",
      explain: "الكتاب (ص ١٠٤): «However, it also brings up questions about its effect on jobs and society»." });

  /* المقالي: تدريب ٦ (ص ١٠٥) */
  e({ q: "Create a product mind map about any application of AI of your choice: name the app in the centre, then give branches for key features, target users, benefits, and challenges.", page: "١٠٥",
      model: "نموذج إجابة مقبول: Centre: «Moallem» — a learning app for prep students. Key features: short video lessons, a question bank with instant feedback, and a study plan that follows the exam timetable. Target users: prep-3 students in Al-Azhar institutes and their teachers. Benefits: revision in the bus, a record of the weak lessons, and less time lost in writing notes. Challenges: the app needs a good internet connection, some students copy the answers instead of thinking, and the content must follow the official book page by page. The mind map shows these four branches around the centre circle, each with two or three short points.",
      rubric: [ { point: "خريطة ذهنية باسم التطبيق في المركز", mark: 1 },
                { point: "أربعة فروع: الميزات، المستخدمون، الفوائد، التحديات", mark: 2 },
                { point: "نقاط قصيرة تحت كل فرع", mark: 1 },
                { point: "سلامة اللغة ووضوح الترتيب", mark: 1 } ] });
})();
