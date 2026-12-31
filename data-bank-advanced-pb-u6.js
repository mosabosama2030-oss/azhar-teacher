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

  /* ---- الدرس الثاني: The Future of AI: Opportunities, Challenges (ص ١٠٦–١١١) ---- */
  /* تدريب ١: مطابقة المفردات (ص ١٠٦) */
  q({ q: "In Task 1, a \"sensor\" is …………………… .",
      options: ["a device that detects or measures physical properties", "a teacher or assistant in an online setting", "assistance or help given to someone in need", "the idea that all members of a group are the same"], answer: 0, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ١: Sensor = A device that detects or measures physical properties." });
  q({ q: "In Task 1, a \"stereotype\" is …………………… .",
      options: ["a device that measures the physical properties of things", "the idea that all members of a group are the same", "a teacher or an assistant in an online setting", "a difficult situation that requires effort to overcome"], answer: 1, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ١: Stereotype = The idea that all members of a group are the same without recognizing individuality." });
  q({ q: "In Task 1, a \"virtual tutor\" is …………………… .",
      options: ["a device that detects changes in light", "assistance given to someone in need", "a teacher or assistant in an online setting", "a moral principle of right conduct"], answer: 2, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ١: Virtual Tutor = A teacher or assistant in an online setting." });
  q({ q: "In Task 1, \"ethical\" means …………………… .",
      options: ["treating people or situations equally", "relating to moral principles or right conduct", "difficult situations that require effort", "assistance or help given to someone"], answer: 1, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ١: Ethical = Relating to moral principles or right conduct." });
  q({ q: "In Task 1, \"fair\" means …………………… .",
      options: ["treating people or situations equally", "detecting physical properties of things", "the same idea about all members of a group", "difficult tasks that require effort"], answer: 0, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ١: Fair = Treating people or situations equally." });

  /* تدريب ٢: اختيار الإجابة الصحيحة (ص ١٠٦–١٠٧) */
  q({ q: "A …………………… can detect changes in temperature or light.",
      options: ["sensor", "button", "computer", "speaker"], answer: 0, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ٢ (١): «A sensor can detect changes in temperature or light» — الإجابة A." });
  q({ q: "Assuming all teenagers love video games is an example of a …………………… .",
      options: ["stereotype", "fact", "prediction", "support"], answer: 0, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ٢ (٢): الحكم على جماعة كلها بحكم واحد = stereotype — الإجابة A." });
  q({ q: "A …………………… can guide students by explaining difficult subjects online.",
      options: ["Coach", "Doctor", "Sensor", "Virtual tutor"], answer: 3, page: "١٠٦",
      explain: "الكتاب (ص ١٠٦) تدريب ٢ (٣): Virtual tutor هو الذي يشرح المواد الصعبة أونلاين — الإجابة D." });
  q({ q: "Friends and family can provide …………………… during tough times.",
      options: ["challenges", "advice", "support", "problems"], answer: 2, page: "١٠٧",
      explain: "الكتاب (ص ١٠٧) تدريب ٢ (٤): «provide support during tough times» — الإجابة C." });
  q({ q: "Making choices that are fair and honest shows …………………… behavior.",
      options: ["ethical", "wrong", "selfish", "careless"], answer: 0, page: "١٠٧",
      explain: "الكتاب (ص ١٠٧) تدريب ٢ (٥): «shows ethical behavior» — الإجابة A." });
  q({ q: "Solving a puzzle can be fun, even if it has …………………… .",
      options: ["challenges", "mistakes", "answers", "shortcuts"], answer: 0, page: "١٠٧",
      explain: "الكتاب (ص ١٠٧) تدريب ٢ (٦): «even if it has challenges» — الإجابة A." });

  /* تدريب ٣: جمل التعارض Adverbial clause of contrast (ص ١٠٧–١٠٨) */
  q({ q: "Which of the following sentences contains an adverbial clause of contrast?",
      options: ["We stayed home because it was raining.", "Although he was tired, he kept working.", "She went to the market after the meeting.", "If you are free, we can meet later."], answer: 1, page: "١٠٧",
      explain: "الكتاب (ص ١٠٧) تدريب ٣ (١): «Although he was tired, he kept working» جملة تعارض — الإجابة B." });
  q({ q: "In \"Even though it was cold, they went for a swim\", the adverbial clause of contrast is …………………… .",
      options: ["Even though it was cold", "they went for a swim", "it was cold", "they went"], answer: 0, page: "١٠٧",
      explain: "الكتاب (ص ١٠٧) تدريب ٣ (٢): جملة التعارض هي «Even though it was cold» — الإجابة A." });
  q({ q: "Complete the sentence with an adverbial clause of contrast: I decided to go out …………………… .",
      options: ["after the rain stopped", "because I needed fresh air", "even though I was feeling sick", "when my friends called me"], answer: 2, page: "١٠٧",
      explain: "الكتاب (ص ١٠٧) تدريب ٣ (٣): «even though I was feeling sick» هي جملة التعارض — الإجابة C." });
  q({ q: "Which conjunction is commonly used in adverbial clauses of contrast?",
      options: ["since", "unless", "although", "because"], answer: 2, page: "١٠٨",
      explain: "الكتاب (ص ١٠٨) تدريب ٣ (٤): although من أدوات التعارض — الإجابة C." });
  q({ q: "Adverbial clauses of contrast typically show …………………… .",
      options: ["a reason for an action", "a comparison between two actions", "a contradiction or unexpected result", "a sequence of events"], answer: 2, page: "١٠٨",
      explain: "الكتاب (ص ١٠٨) تدريب ٣ (٦): جملة التعارض تُظهر تناقضًا أو نتيجة غير متوقعة — الإجابة C." });

  /* تدريب ٤: تصحيح الخطأ (ص ١٠٨) */
  q({ q: "In \"He continued working despite he was exhausted\", the correct form is …………………… .",
      options: ["despite being exhausted", "despite he was exhausted", "despite of he was exhausted", "despite that he exhausted"], answer: 0, page: "١٠٨",
      explain: "الكتاب (ص ١٠٨) تدريب ٤ (١): بعد despite يأتي اسم أو v-ing لا جملة كاملة، فالصواب «despite being exhausted»." });
  q({ q: "In \"She smiled in spite of she was angry\", the correct form is …………………… .",
      options: ["in spite of being angry", "in spite of she is angry", "in spite she was angry", "in spite of that she angry"], answer: 0, page: "١٠٨",
      explain: "الكتاب (ص ١٠٨) تدريب ٤ (٢): الصواب «in spite of being angry» أو «although she was angry»." });
  q({ q: "In \"But they were poor, they were happy\", the correct sentence begins with …………………… .",
      options: ["Although they were poor", "But although they were poor", "Despite they were poor", "However they were poor"], answer: 0, page: "١٠٨",
      explain: "الكتاب (ص ١٠٨) تدريب ٤ (٣): الصواب «Although they were poor, they were happy»." });
  q({ q: "In \"Even though he is late, but I will wait for him\", the correct sentence is …………………… .",
      options: ["Even though he is late, I will wait for him.", "Even though he is late, but I will wait.", "Although he is late, but I will wait.", "Even though he is late, and but I will wait."], answer: 0, page: "١٠٨",
      explain: "الكتاب (ص ١٠٨) تدريب ٤ (٤): لا يُجمع between even though وbut، فالصواب حذف but." });

  /* تدريب ٥: القراءة (ص ١٠٩) */
  q({ q: "According to the passage, the main concern about AI as it becomes more advanced is …………………… .",
      options: ["the ethical issues", "the price of the devices", "the speed of the internet", "the size of the data centres"], answer: 0, page: "١٠٩",
      explain: "الكتاب (ص ١٠٩): «One major concern is the ethical issues that arise as AI becomes more advanced»." });
  q({ q: "What is one challenge with AI systems, according to the passage?",
      options: ["They are always accurate.", "They can learn stereotypes.", "They never make mistakes.", "They are easy to create."], answer: 1, page: "١٠٩",
      explain: "الكتاب (ص ١٠٩) تدريب ٥ (B-٤): «They can learn stereotypes» — الإجابة B، والنص: «AI systems can sometimes learn stereotypes from the data they are trained on»." });
  q({ q: "AI systems should be used fairly to …………………… .",
      options: ["make AI smarter", "avoid discrimination", "increase data usage", "reduce cost"], answer: 1, page: "١٠٩",
      explain: "الكتاب (ص ١٠٩) تدريب ٥ (B-٥): «to avoid discrimination» — الإجابة B، والنص: «designed to avoid discrimination and treat everyone equally»." });
  q({ q: "According to the passage, an AI system might make biased decisions about …………………… if it learns from biased data.",
      options: ["hiring or loan approvals", "the weather and the climate", "school timetables and exams", "the price of the train tickets"], answer: 0, page: "١٠٩",
      explain: "الكتاب (ص ١٠٩): «an AI system might make biased decisions about hiring or loan approvals if it learns from biased data»." });
  q({ q: "According to the passage, what happens when AI learns stereotypes from the data it is trained on?",
      options: ["It can lead to unfair decisions.", "It always becomes more accurate.", "It stops working completely.", "It needs more engineers to run."], answer: 0, page: "١٠٩",
      explain: "الكتاب (ص ١٠٩): «which can lead to unfair decisions»." });

  /* المقالي: تدريب ٦ (ص ١١٠–١١١) */
  e({ q: "Use the sentence frames of Task 6 to write a paragraph about the application you chose in Lesson 1: an introduction, body sentences about one key feature, performance and functionality, then a conclusion.", page: "١١٠",
      model: "نموذج إجابة مقبول: «Moallem is a learning app that offers a variety of features designed to make revision easier for prep students. One key feature of Moallem is its question bank, which gives the student the page of the book for every answer, so he can check it himself. In terms of performance, the app works offline after the first download, so it opens quickly even with a weak connection. Another important aspect is functionality, where users can build a study plan for the week and mark the lessons they have finished. Furthermore, Moallem is known for its simple Arabic interface, which a student can use without any training. Overall, Moallem is highly valued because of its clear feedback and its careful matching to the official book.»",
      rubric: [ { point: "مقدمة جملة عامة عن التطبيق", mark: 1 },
                { point: "جسم فيه ميزة ووصف الأداء والوظائف", mark: 2 },
                { point: "استخدام عبارات الربط من الكتاب", mark: 1 },
                { point: "خاتمة وسلامة اللغة", mark: 1 } ] });


  /* ---- الدرس الثالث: Unveiling AI Magic: Everyday Applications (ص ١١٢–١١٨) ---- */
  /* تدريب ١: إكمال الفراغات بكلمات معطاة (ص ١١٢) */
  q({ q: "The …………………… helps you manage your tasks by setting alerts for important events.",
      options: ["reminder", "recommendation", "style", "integrated"], answer: 0, page: "١١٢",
      explain: "الكتاب (ص ١١٢) تدريب ١ (١): The reminder helps you manage your tasks by setting alerts for important events." });
  q({ q: "This software …………………… data to find patterns that can help improve your experience.",
      options: ["analyse", "diagnose", "integrated", "reminder"], answer: 0, page: "١١٢",
      explain: "الكتاب (ص ١١٢) تدريب ١ (٢): This software analyse data to find patterns that can help improve your experience." });
  q({ q: "The doctor used a new tool to …………………… the patient's condition quickly and accurately.",
      options: ["diagnose", "analyse", "integrate", "recommend"], answer: 0, page: "١١٢",
      explain: "الكتاب (ص ١١٢) تدريب ١ (٣): The doctor used a new tool to diagnose the patient's condition quickly and accurately." });
  q({ q: "The smartphone …………………… can answer your questions and perform tasks like setting alarms.",
      options: ["voice assistant", "reminder", "recommendation", "style"], answer: 0, page: "١١٢",
      explain: "الكتاب (ص ١١٢) تدريب ١ (٤): The smartphone voice assistant can answer your questions and perform tasks like setting alarms." });
  q({ q: "The system is …………………… with several apps, making it easier to access everything in one place.",
      options: ["integrated", "diagnosed", "analysed", "recommended"], answer: 0, page: "١١٢",
      explain: "الكتاب (ص ١١٢) تدريب ١ (٥): The system is integrated with several apps, making it easier to access everything in one place." });
  q({ q: "The app offers a …………………… based on your previous activity and preferences.",
      options: ["recommendation", "reminder", "diagnose", "style"], answer: 0, page: "١١٢",
      explain: "الكتاب (ص ١١٢) تدريب ١ (٦): The app offers a recommendation based on your previous activity and preferences." });

  /* تدريب ٢: مطابقة المفردات (ص ١١٣) */
  q({ q: "In Task 2, a \"recommendation\" is …………………… .",
      options: ["a suggestion about what to do or try", "a way of doing something, like dressing or writing", "a digital helper that listens to your commands", "combined parts working together as one"], answer: 0, page: "١١٣",
      explain: "الكتاب (ص ١١٣) تدريب ٢: Recommendation = A suggestion about what to do or try (G)." });
  q({ q: "In Task 2, \"analyse\" means …………………… .",
      options: ["to find out the cause of a problem or illness", "to look closely at something to understand it", "to combine parts so they work together", "to give a suggestion about what to try"], answer: 1, page: "١١٣",
      explain: "الكتاب (ص ١١٣) تدريب ٢: Analyse = To look closely at something to understand it (D)." });
  q({ q: "In Task 2, \"style\" means …………………… .",
      options: ["a way of doing something, like dressing or writing", "a note or message to help you remember something", "a digital helper that answers your commands", "combined parts working together as one"], answer: 0, page: "١١٣",
      explain: "الكتاب (ص ١١٣) تدريب ٢: Style = A way of doing something, like dressing or writing (A)." });
  q({ q: "In Task 2, \"diagnose\" means …………………… .",
      options: ["to look closely at something to understand it", "to find out the cause of a problem or illness", "to give a suggestion about what to do", "to combine several parts into one system"], answer: 1, page: "١١٣",
      explain: "الكتاب (ص ١١٣) تدريب ٢: Diagnose = To find out the cause of a problem or illness (F)." });
  q({ q: "In Task 2, \"integrated\" means …………………… .",
      options: ["a note or message to help you remember", "combined parts working together as one", "a way of doing something, like writing", "a suggestion about what to do or try"], answer: 1, page: "١١٣",
      explain: "الكتاب (ص ١١٣) تدريب ٢: Integrated = Combined parts working together as one (B)." });
  q({ q: "In Task 2, a \"voice assistant\" is …………………… .",
      options: ["a digital helper that listens to your commands and responds", "a note or message to help you remember something", "a way of doing something, like dressing or writing", "a suggestion about what to do or try"], answer: 0, page: "١١٣",
      explain: "الكتاب (ص ١١٣) تدريب ٢: Voice assistant = A digital helper that listens to your commands and responds (C)." });

  /* اختبار الوحدة ٦: المفردات والتراكيب (ص ١١٥) */
  q({ q: "…………………… is helping computers understand and learn from data.",
      options: ["AI", "Software", "Electricity", "Communication"], answer: 0, page: "١١٥",
      explain: "الكتاب (ص ١١٥) Test 6 (B-١): AI is helping computers understand and learn from data — الإجابة A." });
  q({ q: "She acted …………………… she had never seen him before.",
      options: ["as if", "because", "even though", "when"], answer: 0, page: "١١٥",
      explain: "الكتاب (ص ١١٥) Test 6 (B-٢): «She acted as if she had never seen him before» — الإجابة A." });
  q({ q: "The company made an …………………… decision to ensure that their products are safe for the environment.",
      options: ["careless", "neutral", "ethical", "harmful"], answer: 2, page: "١١٥",
      explain: "الكتاب (ص ١١٥) Test 6 (B-٣): «an ethical decision to ensure that their products are safe for the environment» — الإجابة C." });
  q({ q: "She faced a big …………………… when she started her new job, but she worked hard to overcome it.",
      options: ["opportunity", "challenge", "advantage", "reward"], answer: 1, page: "١١٥",
      explain: "الكتاب (ص ١١٥) Test 6 (B-٤): «faced a big challenge … but she worked hard to overcome it» — الإجابة B." });

  /* تصحيح الكلمات المسطّرة (ص ١١٦) */
  q({ q: "In \"She ran as although she was tired\", the correct form is …………………… .",
      options: ["as if she was tired", "as although she was tired", "as of she was tired", "as that she was tired"], answer: 0, page: "١١٦",
      explain: "الكتاب (ص ١١٦) (٥-١): لا تُجمع as مع although، والصواب «as if she was tired» أو «although she was tired»." });
  q({ q: "In \"They acted as of they didn't care\", the correct form is …………………… .",
      options: ["as if they didn't care", "as of they didn't care", "as that they didn't care", "as although they didn't care"], answer: 0, page: "١١٦",
      explain: "الكتاب (ص ١١٦) (٥-٣): الصواب «as if they didn't care»." });

  /* فهم المقروء (ص ١١٦–١١٧) */
  q({ q: "According to the passage, in online shopping AI …………………… .",
      options: ["suggests products based on your earlier searches", "makes phone calls to the customers for the shop", "books travel tickets for the users of the website", "writes reviews for the online stores and their goods"], answer: 0, page: "١١٦",
      explain: "الكتاب (ص ١١٦): «In shopping, AI suggests products based on what you've looked at before»." });
  q({ q: "According to the passage, AI helps doctors to …………………… .",
      options: ["diagnose and suggest treatments", "write their medical books", "teach the students in class", "build new hospitals in the city"], answer: 0, page: "١١٦",
      explain: "الكتاب (ص ١١٦): «It also plays a role in healthcare by helping doctors diagnose and suggest treatments»." });
  q({ q: "According to the passage, in the workplace AI handles tasks like …………………… .",
      options: ["data entry and customer service", "hiring and training the new staff", "designing the buildings and roads", "teaching the workers new languages"], answer: 0, page: "١١٦",
      explain: "الكتاب (ص ١١٦): «In the workplace, AI handles tasks like data entry and customer service»." });
  q({ q: "According to the passage, navigation apps use AI to …………………… .",
      options: ["find the fastest routes", "translate the street names", "count the number of the cars", "predict the price of the fuel"], answer: 0, page: "١١٦",
      explain: "الكتاب (ص ١١٦): «finding the fastest routes in navigation apps»." });

  /* المقالي: تدريب ٤ (ص ١١٤) */
  e({ q: "Complete the sentence frames of Task 4 and use them to revise your paragraph about an application of your choice, adding three details in brackets as evidence.", page: "١١٤",
      model: "نموذج إجابة مقبول: «Moallem is a learning app for prep students. The product has many users (more than 20,000 students in Al-Azhar institutes) and is often recommended by experts (Salem, 2025). It is known for being user-friendly (a simple Arabic interface with two buttons on the home screen) and has won several awards (Salem, 2025). The app follows the official book page by page, so the student can check the page of every answer (Ministry of Education, 2025), and it keeps a record of the weak lessons to revise them again.»",
      rubric: [ { point: "إكمال الإطارين بالرقم والمصدر", mark: 2 },
                { point: "ثلاث تفاصيل بين قوسين للتوضيح أو الدليل", mark: 2 },
                { point: "سلامة اللغة وترابط الفقرة", mark: 1 } ] });

  /* المقالي: الكتابة (ص ١١٧) */
  e({ q: "Write a paragraph of six sentences about \"Popular mobile apps\".", page: "١١٧",
      model: "نموذج إجابة مقبول: Mobile apps have become part of the daily life of most students. WhatsApp is popular because it is fast and free, and it lets people send messages and voice notes easily. YouTube is another popular app, and it gives millions of videos for learning and entertainment. Students also use dictionaries and learning apps to revise their lessons on the way to school. Most of these apps need an internet connection, so the family usually pays for a data package every month. In my opinion, the best app is the one that saves time and does not take the student away from his study.",
      rubric: [ { point: "ست جمل مكتملة عن تطبيقات مشهورة", mark: 2 },
                { point: "ذكر اسمين أو أكثر مع سبب الشهرة", mark: 1 },
                { point: "ترابط الجمل وسلامة اللغة", mark: 1 },
                { point: "رأي أو خاتمة مناسبة", mark: 1 } ] });

})();
