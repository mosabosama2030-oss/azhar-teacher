/* بنك أسئلة: مادة Advanced (المستوى الرفيع) — من كتاب التدريبات الرسمي، الوحدة الخامسة «Study Smart not Hard»، ٣١ ديسمبر ٢٠٢٦.
   المصدر: «ENGLISH for Al-Azhar — Practice Book, Units 5-8 (G09_PB_5-8-2025)»، قطاع المعاهد الأزهرية.
   التحقق: صفحات ٨٤، ٨٥، ٨٦، ٨٧، ٨٨ قُرئت كصور من الكتاب نفسه، ورقم الصفحة المطبوعة هو المرجع.
   الدرس الأول (ص ٨٤–٨٨) مكتمل هنا؛ الدرسان الثاني والثالث يُضافان في دفعة لاحقة.
   الصح/خطأ في questions، والمقالي في essays بنموذج إجابة وrubric مجموعه ٥. */
(function () {
  var Q = (window.QUIZZES = window.QUIZZES || {});
  /* كويز مستقل لمادة Advanced (كتاب التدريبات). البنوك القديمة advanced-unit1..4
     بقت لمادة English (subjectId: english) وأكوادها advanced:qN زي ما هي،
     فالبنك الجديد هنا كويزه advanced_pb عشان المادتين ما يختلطوش. */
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

  /* ---- الدرس الأول: Understanding Your Learning Style (ص ٨٤–٨٨) ---- */
  /* المفردات: تدريب ١ (ص ٨٤) */
  q({ q: "In Task 1, the word \"aids\" means …………………… .",
      options: ["a tool or resource that helps in learning", "a way or method of doing something", "a diagram used to organize ideas", "a test or trial to discover something new"], answer: 0, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ١: Aids = A tool or resource that helps in learning." });
  q({ q: "In Task 1, the word \"style\" means …………………… .",
      options: ["a tool that helps in learning", "a test to discover something new", "a way or method of doing something", "a diagram that organizes ideas"], answer: 2, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ١: Style = A way or method of doing something." });
  q({ q: "In Task 1, a \"mind map\" is …………………… .",
      options: ["a test or trial to discover something new", "a diagram used to organize ideas visually", "a learning style that involves physical activity", "a way or method of doing something"], answer: 1, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ١: Mind map = A diagram used to organize ideas visually." });
  q({ q: "In Task 1, an \"experiment\" is …………………… .",
      options: ["a diagram used to organize ideas visually", "a way or method of doing something", "a test or trial to discover something new", "a tool or resource that helps in learning"], answer: 2, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ١: Experiment = A test or trial to discover something new." });
  q({ q: "In Task 1, \"kinesthetic\" describes …………………… .",
      options: ["a learning style that involves physical activity", "a way or method of doing something", "a tool or resource that helps in learning", "a test or trial to discover something new"], answer: 0, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ١: Kinesthetic = A learning style that involves physical activity." });
  q({ q: "In Task 1, \"move around\" means …………………… .",
      options: ["to sit still and rest", "to give something away", "to walk and change position often", "to get down from a place"], answer: 2, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ١: Move around = To walk or change position frequently." });
  q({ q: "The word that describes something \"related to seeing or images\" is …………………… .",
      options: ["auditory", "visual", "kinesthetic", "complex"], answer: 1, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ١ (الوصف C): Related to seeing or images، والكلمة المقابلة لها في نص الدرس (ص ٨٦) هي visual: «Some learners are visual, preferring to see information through pictures, diagrams, or charts»." });

  /* تدريب ٢: اختيار الإجابة الصحيحة (ص ٨٤–٨٥) */
  q({ q: "The …………………… of his clothes is casual, with jeans and a t-shirt every day.",
      options: ["price", "brand", "style", "stay"], answer: 2, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ٢ (١): «The style of his clothes is casual» — الإجابة C." });
  q({ q: "She used …………………… like pictures and charts to help explain her ideas clearly.",
      options: ["devices", "aids", "tools", "tasks"], answer: 1, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ٢ (٢): «She used aids like pictures and charts» — الإجابة B." });
  q({ q: "In the science class, the students did a/an …………………… to test their hypotheses.",
      options: ["task", "experiment", "kinesthetic", "mind map"], answer: 1, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ٢ (٣): «the students did a/an experiment to test their hypotheses» — الإجابة B." });
  q({ q: "A …………………… learner is someone who learns best by doing physical activities.",
      options: ["style", "kinesthetic", "task", "visual"], answer: 1, page: "٨٤",
      explain: "الكتاب (ص ٨٤) تدريب ٢ (٤): «A kinesthetic learner is someone who learns best by doing physical activities» — الإجابة B." });
  q({ q: "To understand the topic better, she created a …………………… to organize all the information.",
      options: ["mind map", "style", "test", "road map"], answer: 0, page: "٨٥",
      explain: "الكتاب (ص ٨٥) تدريب ٢ (٥): «she created a mind map to organize all the information» — الإجابة A." });
  q({ q: "During the break, we decided to …………………… to stretch our legs and get some fresh air.",
      options: ["give away", "sit still", "move around", "get down"], answer: 2, page: "٨٥",
      explain: "الكتاب (ص ٨٥) تدريب ٢ (٦): «we decided to move around to stretch our legs» — الإجابة C." });

  /* تدريب ٣: الضمائر الانعكاسية (ص ٨٥–٨٦) */
  q({ q: "She prepared the entire meal by …………………… .",
      options: ["herself", "itself", "himself", "ourselves"], answer: 0, page: "٨٥",
      explain: "الكتاب (ص ٨٥) تدريب ٣ (١): الفاعل She، فالضمير الانعكاسي himself؟ لا: herself — الإجابة A." });
  q({ q: "Which sentence uses a reflexive pronoun correctly?",
      options: ["He looked at myself in the mirror.", "We taught themselves how to play chess.", "I injured myself while hiking.", "The cat cleaned herself before eating."], answer: 2, page: "٨٥",
      explain: "الكتاب (ص ٨٥) تدريب ٣ (٢): الصحيحة هي «I injured myself while hiking» — الفاعل I والضمير myself — الإجابة C. (A) خطأ لأن الفاعل He، و(B) خطأ لأن الفاعل We، و(D) خطأ لأن الفاعل The cat." });
  q({ q: "Which sentence uses a reflexive pronoun INCORRECTLY?",
      options: ["The children entertained themselves with games.", "You should take care of yourself.", "She blamed himself for the mistake.", "They congratulated themselves on a job well done."], answer: 2, page: "٨٥",
      explain: "الكتاب (ص ٨٥) تدريب ٣ (٣): الخطأ في «She blamed himself» — الصواب herself — الإجابة C." });
  q({ q: "Reflexive pronouns are used when the subject and the object are …………………… .",
      options: ["the same", "different", "in different tenses", "plural"], answer: 0, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٣ (٤): Reflexive pronouns are used when the subject and the object are the same — الإجابة A." });
  q({ q: "Which of the following is NOT a reflexive pronoun?",
      options: ["himself", "themselves", "yourself", "him"], answer: 3, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٣ (٥): him ضمير مفعول وليس انعكاسيًا — الإجابة D." });
  q({ q: "We must remind …………………… to check the schedule every morning.",
      options: ["yourself", "ourselves", "myself", "themselves"], answer: 1, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٣ (٦): الفاعل We، فالصواب ourselves — الإجابة B." });

  /* تدريب ٤: تصحيح الخطأ (ص ٨٦) */
  q({ q: "In the sentence \"She decided to do the project by myself\", the correct word is …………………… .",
      options: ["herself", "himself", "itself", "themselves"], answer: 0, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٤ (١): الخطأ في myself، والصواب herself لأن الفاعل She." });
  q({ q: "In the sentence \"The dog entertained itselfs with a toy\", the correct word is …………………… .",
      options: ["itself", "himself", "themselves", "ourselves"], answer: 0, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٤ (٢): الخطأ في itselfs، والصواب itself." });
  q({ q: "In the sentence \"They congratulated himself on his achievement\", the correct word is …………………… .",
      options: ["himself", "themselves", "ourselves", "yourself"], answer: 1, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٤ (٤): الخطأ في himself، والصواب themselves لأن الفاعل They." });
  q({ q: "In the sentence \"We should take care of himself during hard times\", the correct word is …………………… .",
      options: ["himself", "themselves", "ourselves", "myself"], answer: 2, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٤ (٥): الخطأ في himself، والصواب ourselves لأن الفاعل We." });
  q({ q: "In the sentence \"He hurt him while playing football\", the correct word is …………………… .",
      options: ["himself", "itself", "themselves", "yourself"], answer: 0, page: "٨٦",
      explain: "الكتاب (ص ٨٦) تدريب ٤ (٦): الخطأ في him، والصواب himself لأن الفاعل والمفعول نفس الشخص." });

  /* تدريب ٥: القراءة (ص ٨٦–٨٧) */
  q({ q: "According to the text, …………………… learners prefer to learn through pictures, diagrams, or charts.",
      options: ["Visual", "Auditory", "Kinesthetic", "None of the above"], answer: 0, page: "٨٧",
      explain: "الكتاب (ص ٨٧) تدريب ٥ (B-٥): Visual learner prefers to learn through pictures, diagrams, or charts — الإجابة A، ونص ص ٨٦ يقول: «Some learners are visual, preferring to see information through pictures, diagrams, or charts»." });
  q({ q: "According to the text, …………………… learners prefer to learn through hands-on activities.",
      options: ["Visual", "Auditory", "Kinesthetic", "None of the above"], answer: 2, page: "٨٧",
      explain: "الكتاب (ص ٨٧) تدريب ٥ (B-٤): Kinesthetic learner prefers to learn through hands-on activities — الإجابة C." });
  q({ q: "According to the text, auditory learners learn best by …………………… .",
      options: ["listening", "moving around the room", "drawing diagrams", "writing notes"], answer: 0, page: "٨٦",
      explain: "الكتاب (ص ٨٦): «Others are auditory and learn best by listening»." });
  q({ q: "According to the text, a mind map helps learners of all types by …………………… .",
      options: ["structuring information", "shortening the lesson", "testing their memory", "recording their voice"], answer: 0, page: "٨٦",
      explain: "الكتاب (ص ٨٦): «It helps learners of all types by structuring information»، ويقول أيضًا إنه «visually showing connections between topics»." });
  q({ q: "By recognizing their learning style, students can …………………… .",
      options: ["choose the best methods that improve understanding and retention", "avoid studying the difficult lessons completely and always", "learn every subject without any practice or revision at all", "depend on the teacher for all the explanations in the lesson"], answer: 0, page: "٨٧",
      explain: "الكتاب (ص ٨٧): «By recognizing their learning style, students can choose the best methods to improve their understanding and retention of material»." });
  q({ q: "Kinesthetic learners understand better through …………………… .",
      options: ["hands-on activities and movement", "listening to long recordings only", "reading silently without any notes", "watching charts without practising"], answer: 0, page: "٨٦",
      explain: "الكتاب (ص ٨٦): «Kinesthetic learners understand better through hands-on activities and movement»." });

  /* المقالي: تدريب ٦ (ص ٨٧) */
  e({ q: "Compare and contrast \"Study wasting time\" and \"Study saving time\" in a short paragraph: mention one similarity and two differences, then give your opinion on which is better and why.", page: "٨٧",
      model: "نموذج إجابة مقبول: Both ways involve time spent studying, so the learner is sitting with the material in both cases. However, study wasting time includes distractions — the phone, noise, or moving between tasks — and it usually ends with little real learning, while study saving time focuses on staying organized: a clear plan, one task at a time, and short breaks that keep concentration. Study wasting time also leaves the student unable to remember what he studied, whereas study saving time makes revision easier because the material was understood the first time. In my opinion, study saving time is better because the same hours give much more learning and leave the student calmer before the exam.",
      rubric: [ { point: "ذكر تشابه واحد بين الحالتين", mark: 1 },
                { point: "ذكر اختلافين واضحين", mark: 2 },
                { point: "رأي شخصي معلَّل بأي أفضل ولماذا", mark: 1 },
                { point: "سلامة اللغة وترابط الفقرة", mark: 1 } ] });

  /* ---- الدرس الثاني: Smart Study Techniques (ص ٨٩–٩٢) ---- */
  /* تدريب ١: إكمال الفراغات (ص ٨٩) */
  q({ q: "She had to …………………… many challenges at work this week.",
      options: ["face", "help", "support", "provide"], answer: 0, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ١ (١): «She had to face many challenges at work this week» — من كلمات التدريب: face." });
  q({ q: "It was a …………………… decision, but he knew it was the right one.",
      options: ["tough", "easy", "simple", "funny"], answer: 0, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ١ (٢): «It was a tough decision, but he knew it was the right one»." });
  q({ q: "Please take …………………… of the important points during the meeting.",
      options: ["note", "care", "part", "place"], answer: 0, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ١ (٣): «Please take note of the important points during the meeting»." });
  q({ q: "This problem is too …………………… to solve without help.",
      options: ["complex", "easy", "simple", "short"], answer: 0, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ١ (٤): «This problem is too complex to solve without help»." });
  q({ q: "The teacher scheduled a study …………………… for the students before the exam.",
      options: ["session", "style", "note", "face"], answer: 0, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ١ (٥): «The teacher scheduled a study session for the students before the exam»." });
  q({ q: "The …………………… helped him understand his strengths and weaknesses.",
      options: ["self-assessment", "session", "style", "note"], answer: 0, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ١ (٦): «The self-assessment helped him understand his strengths and weaknesses»." });

  /* تدريب ٢: اختيار الإجابة الصحيحة (ص ٨٩–٩٠) */
  q({ q: "He found the …………………… process challenging because he had to assess his own performance.",
      options: ["facebook", "self-assessment", "notebook", "season"], answer: 1, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ٢ (١): «He found the self-assessment process challenging because he had to assess his own performance» — الإجابة B." });
  q({ q: "During the meeting, the manager gave a …………………… on the new marketing strategy.",
      options: ["session", "complex", "style", "note"], answer: 0, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ٢ (٢): «the manager gave a session on the new marketing strategy» — الإجابة A." });
  q({ q: "The task was so …………………… that it took several hours to complete.",
      options: ["easy", "simple", "tough", "funny"], answer: 2, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ٢ (٣): «The task was so tough that it took several hours to complete» — الإجابة C." });
  q({ q: "The teacher asked us to write a …………………… to help us remember the key points of the lesson.",
      options: ["tone", "note", "word", "mail"], answer: 1, page: "٨٩",
      explain: "الكتاب (ص ٨٩) تدريب ٢ (٤): «write a note to help us remember the key points» — الإجابة B." });
  q({ q: "She tried to …………………… her frustration and remain calm during the difficult meeting.",
      options: ["face", "help", "support", "provide"], answer: 0, page: "٩٠",
      explain: "الكتاب (ص ٩٠) تدريب ٢ (٥): «She tried to face her frustration and remain calm» — الإجابة A." });
  q({ q: "The puzzle was …………………… because it had many pieces and took time to figure out.",
      options: ["real", "cool", "complex", "nice"], answer: 2, page: "٩٠",
      explain: "الكتاب (ص ٩٠) تدريب ٢ (٦): «The puzzle was complex because it had many pieces» — الإجابة C." });

  /* تدريب ٣: الأسماء المجردة (ص ٩٠–٩١) */
  q({ q: "Which of the following is an abstract noun?",
      options: ["Chair", "Love", "Dog", "Mountain"], answer: 1, page: "٩٠",
      explain: "الكتاب (ص ٩٠) تدريب ٣ (١): Love اسم مجرد (شعور) — الإجابة B." });
  q({ q: "Which sentence contains an abstract noun?",
      options: ["The boy climbed the tree.", "Her courage inspired everyone.", "The painting was colorful.", "The room is clean."], answer: 1, page: "٩٠",
      explain: "الكتاب (ص ٩٠) تدريب ٣ (٢): courage اسم مجرد في «Her courage inspired everyone» — الإجابة B." });
  q({ q: "In the sentence \"Happiness is the key to a fulfilling life\", the abstract noun is …………………… .",
      options: ["Happiness", "Key", "Life", "Fulfilling"], answer: 0, page: "٩٠",
      explain: "الكتاب (ص ٩٠) تدريب ٣ (٣): Happiness هي الاسم المجرد — الإجابة A." });
  q({ q: "Which of these words is an abstract noun?",
      options: ["Honesty", "Table", "Apple", "Window"], answer: 0, page: "٩٠",
      explain: "الكتاب (ص ٩٠) تدريب ٣ (٤): Honesty صفة/خُلق، فهي اسم مجرد — الإجابة A." });
  q({ q: "Abstract nouns refer to …………………… .",
      options: ["things you can touch", "people and animals", "ideas, feelings, or qualities", "physical objects"], answer: 2, page: "٩٠",
      explain: "الكتاب (ص ٩٠) تدريب ٣ (٥): Abstract nouns refer to Ideas, feelings, or qualities — الإجابة C." });
  q({ q: "Which of these sentences uses an abstract noun?",
      options: ["The flowers bloomed beautifully.", "Her kindness made a difference.", "The car stopped abruptly.", "He opened the book slowly."], answer: 1, page: "٩١",
      explain: "الكتاب (ص ٩١) تدريب ٣ (٦): kindness اسم مجرد في «Her kindness made a difference» — الإجابة B." });

  /* تدريب ٤: تصحيح الخطأ (ص ٩١) */
  q({ q: "In the sentence \"The beautiful of the sunset amazed everyone\", the correct word is …………………… .",
      options: ["beauty", "beautifully", "beautify", "beautiful"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١) تدريب ٤ (١): beautiful صفة في موضع اسم، والصواب beauty." });
  q({ q: "In the sentence \"He showed many courage during the competition\", the correct form is …………………… .",
      options: ["much courage", "many courages", "a courage", "courages"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١) تدريب ٤ (٢): courage اسم غير معدود، فالصواب much courage لا many courage." });
  q({ q: "In the sentence \"The teacher praised the students for their knowledges\", the correct word is …………………… .",
      options: ["knowledge", "knowledges", "knowing", "knowledgeable"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١) تدريب ٤ (٣): knowledge غير معدود، فالصواب knowledge بدون s." });
  q({ q: "In the sentence \"We could feel the happy in the room\", the correct word is …………………… .",
      options: ["happiness", "happily", "happy", "unhappy"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١) تدريب ٤ (٤): happy صفة في موضع اسم، والصواب happiness." });
  q({ q: "In the sentence \"He was filled with angry after the argument\", the correct word is …………………… .",
      options: ["anger", "angry", "angrily", "angers"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١) تدريب ٤ (٦): angry صفة بعد with، والصواب الاسم anger." });

  /* تدريب ٥: القراءة (ص ٩١–٩٢) */
  q({ q: "According to the text, how can self-assessment help your studies?",
      options: ["It helps identify areas for improvement.", "It helps you relax before the exam.", "It makes studying easier than before.", "It stops you from making any mistakes."], answer: 0, page: "٩٢",
      explain: "الكتاب (ص ٩٢) تدريب ٥ (B-٤): «It helps identify areas for improvement» — الإجابة A، ونص ص ٩١: «This helps identify areas where you need improvement»." });
  q({ q: "To manage complex topics, students can …………………… .",
      options: ["ignore them completely", "break them into smaller parts", "skip them in the exam", "memorize them all at once"], answer: 1, page: "٩٢",
      explain: "الكتاب (ص ٩٢) تدريب ٥ (B-٥): «break them into smaller parts» — الإجابة B، ونص ص ٩١: «breaking them into smaller parts makes learning easier»." });
  q({ q: "According to the text, a study plan should focus on …………………… .",
      options: ["difficult subjects while reviewing easier ones", "the easiest subjects only, all the time", "the subjects the teacher likes most", "one subject until it is completely finished"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١): «Create a study plan that focuses on difficult subjects while reviewing easier ones»." });
  q({ q: "According to the text, self-assessment means asking yourself …………………… .",
      options: ["what you understand and what needs more work", "how many pages you have read today", "which teacher explains the lesson best", "when the next exam will be held"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١): «Ask yourself what you understand and what needs more work»." });
  q({ q: "According to the text, students should face the challenges of studying with …………………… .",
      options: ["a positive attitude", "more free time", "a longer study plan", "extra private lessons"], answer: 0, page: "٩١",
      explain: "الكتاب (ص ٩١): «it's important to face challenges with a positive attitude»." });

  /* المقالي: تدريب ٦ (ص ٩٢) */
  e({ q: "Write a short paragraph describing the similarities between \"Study wasting time\" and \"Study saving time\".", page: "٩٢",
      model: "نموذج إجابة مقبول: Both kinds of study take place in the same hours of the day and both need a desk, a book and a learner who is trying to learn something. In both cases the student spends time with the material and may feel tired afterwards, and both can end with an exam coming closer. Both also depend on the student's habits: whoever starts late at night will feel the same pressure in the two cases. The real difference is not in the time itself but in how it is used, because the same hour can give a lot or almost nothing.",
      rubric: [ { point: "ذكر تشابهين واضحين على الأقل", mark: 2 },
                { point: "فقرة مترابطة لا نقاطًا متفرقة", mark: 1 },
                { point: "سلامة اللغة والزمن المستخدم", mark: 1 },
                { point: "عدم الخلط بين التشابه والاختلاف", mark: 1 } ] });


  /* ---- الدرس الثالث: Effective Note-Taking (ص ٩٣–٩٩) ---- */
  /* تدريب ١: الكلمات المتقاطعة (ص ٩٣) */
  q({ q: "In the crossword of Task 1, the word for \"A connection between two things\" is …………………… .",
      options: ["link", "note", "mark", "line"], answer: 0, page: "٩٣",
      explain: "الكتاب (ص ٩٣) تدريب ١ (Across ٣): A connection between two things = link (٤ حروف على الشبكة)." });
  q({ q: "In the crossword of Task 1, the word for \"To provide a brief overview of the main points\" is …………………… .",
      options: ["summarize", "memorize", "organize", "criticize"], answer: 0, page: "٩٣",
      explain: "الكتاب (ص ٩٣) تدريب ١ (Across ٤): To provide a brief overview of the main points = summarize." });
  q({ q: "In the crossword of Task 1, the word for \"Producing the desired result\" is …………………… .",
      options: ["effective", "active", "creative", "expensive"], answer: 0, page: "٩٣",
      explain: "الكتاب (ص ٩٣) تدريب ١ (Down ١): Producing the desired result = effective." });
  q({ q: "In the crossword of Task 1, the word for \"A meeting for training or discussion\" is …………………… .",
      options: ["workshop", "workbook", "network", "workout"], answer: 0, page: "٩٣",
      explain: "الكتاب (ص ٩٣) تدريب ١ (Down ٢): A meeting for training or discussion = workshop." });
  q({ q: "In the crossword of Task 1, the word for \"To store information for future reference\" is …………………… .",
      options: ["record", "report", "repeat", "revise"], answer: 0, page: "٩٣",
      explain: "الكتاب (ص ٩٣) تدريب ١ (Down ٣): To store information for future reference = record." });
  q({ q: "In the crossword of Task 1, the word for \"In motion or currently happening\" is …………………… .",
      options: ["active", "effective", "attractive", "creative"], answer: 0, page: "٩٣",
      explain: "الكتاب (ص ٩٣) تدريب ١ (Down ٤): In motion or currently happening = active." });

  /* تدريب ٢: اختيار الإجابة الصحيحة (ص ٩٤) */
  q({ q: "She wanted to …………………… her skills by attending a new course.",
      options: ["analyze", "enhance", "summarize", "ignore"], answer: 1, page: "٩٤",
      explain: "الكتاب (ص ٩٤) تدريب ٢ (١): «She wanted to enhance her skills by attending a new course» — الإجابة B." });
  q({ q: "Before the meeting, the manager asked everyone to …………………… their ideas into a single page.",
      options: ["simplify", "summarize", "confuse", "complicate"], answer: 1, page: "٩٤",
      explain: "الكتاب (ص ٩٤) تدريب ٢ (٢): «to summarize their ideas into a single page» — الإجابة B." });
  q({ q: "He used a notebook to …………………… his thoughts during the conference.",
      options: ["organize", "record", "waste", "forget"], answer: 1, page: "٩٤",
      explain: "الكتاب (ص ٩٤) تدريب ٢ (٣): «He used a notebook to record his thoughts» — الإجابة B." });
  q({ q: "To stay …………………… at work, she takes short breaks every hour.",
      options: ["idle", "lazy", "active", "distracted"], answer: 2, page: "٩٤",
      explain: "الكتاب (ص ٩٤) تدريب ٢ (٤): «To stay active at work, she takes short breaks» — الإجابة C." });
  q({ q: "The team was excited to join the …………………… where they could learn new strategies.",
      options: ["routine", "workshop", "vacation", "break"], answer: 1, page: "٩٤",
      explain: "الكتاب (ص ٩٤) تدريب ٢ (٥): «join the workshop where they could learn new strategies» — الإجابة B." });
  q({ q: "It's important to …………………… the main points from the meeting so you can remember them later.",
      options: ["skip", "summarize", "complicate", "avoid"], answer: 1, page: "٩٤",
      explain: "الكتاب (ص ٩٤) تدريب ٢ (٦): «summarize the main points from the meeting» — الإجابة B." });

  /* اختبار الوحدة: المفردات والتراكيب (ص ٩٦) */
  q({ q: "He wanted to …………………… the main points of the discussion for the report.",
      options: ["explore", "summarize", "clarify", "create"], answer: 1, page: "٩٦",
      explain: "الكتاب (ص ٩٦) Test 5 (B-١): «He wanted to summarize the main points of the discussion» — الإجابة B." });
  q({ q: "He had to …………………… the challenges of working in a new environment.",
      options: ["reduce", "face", "understand", "remove"], answer: 1, page: "٩٦",
      explain: "الكتاب (ص ٩٦) Test 5 (B-٢): «He had to face the challenges of working in a new environment» — الإجابة B." });
  q({ q: "We decided to paint the house by …………………… .",
      options: ["themselves", "yourself", "ourselves", "herself"], answer: 2, page: "٩٦",
      explain: "الكتاب (ص ٩٦) Test 5 (B-٣): الفاعل We، فالصواب ourselves — الإجابة C." });
  q({ q: "A …………………… helps organize ideas in a visual way.",
      options: ["graph", "mind map", "process", "file"], answer: 1, page: "٩٦",
      explain: "الكتاب (ص ٩٦) Test 5 (B-٤): «A mind map helps organize ideas in a visual way» — الإجابة B." });
  q({ q: "People who prefer …………………… learning enjoy hands-on activities.",
      options: ["kinesthetic", "technical", "strategic", "visual"], answer: 0, page: "٩٦",
      explain: "الكتاب (ص ٩٦) Test 5 (B-٥): «People who prefer kinesthetic learning enjoy hands-on activities» — الإجابة A." });
  q({ q: "I hurt …………………… while trying to lift the heavy box.",
      options: ["yourself", "herself", "myself", "itself"], answer: 2, page: "٩٦",
      explain: "الكتاب (ص ٩٦) Test 5 (B-٦): الفاعل I، فالصواب myself — الإجابة C." });

  /* تصحيح الكلمات المسطّرة (ص ٩٧) */
  q({ q: "In \"The brave of the firefighters saved many lives\", the correct word is …………………… .",
      options: ["bravery", "bravely", "brave", "braveness"], answer: 0, page: "٩٧",
      explain: "الكتاب (ص ٩٧) (٣-❶): brave صفة في موضع اسم، والصواب bravery." });
  q({ q: "In \"His happyness was evident when he received the award\", the correct spelling is …………………… .",
      options: ["happiness", "happyness", "happieness", "happines"], answer: 0, page: "٩٧",
      explain: "الكتاب (ص ٩٧) (٣-❷): الصواب happiness (حذف y وإضافة i)." });
  q({ q: "In \"She was known for her intelligent and quick thinking\", the correct word is …………………… .",
      options: ["intelligence", "intelligently", "intelligent", "intelligents"], answer: 0, page: "٩٧",
      explain: "الكتاب (ص ٩٧) (٣-❸): intelligent صفة في موضع اسم، والصواب intelligence." });
  q({ q: "In \"The students showed great patiences during the long wait\", the correct word is …………………… .",
      options: ["patience", "patiences", "patient", "patiently"], answer: 0, page: "٩٧",
      explain: "الكتاب (ص ٩٧) (٣-❺): patience اسم غير معدود، فالصواب patience بدون s." });

  /* فهم المقروء: نص إدارة الوقت (ص ٩٧–٩٨) */
  q({ q: "According to the passage, the main benefit of time management during school days is …………………… .",
      options: ["less homework", "better grades", "more free time", "less stress"], answer: 3, page: "٩٨",
      explain: "الكتاب (ص ٩٨) (B-٤): الإجابة Less stress — D، والنص (ص ٩٧): «It helps you stay organized and reduces stress»." });
  q({ q: "In the passage, the pronoun \"it\" in \"It helps you stay organized\" refers to …………………… .",
      options: ["time management", "homework", "studying", "school"], answer: 0, page: "٩٨",
      explain: "الكتاب (ص ٩٨) (B-٥): it refers to time management — الإجابة A." });
  q({ q: "According to the passage, time management helps maintain a healthy mind by …………………… .",
      options: ["allowing free time to relax or do hobbies", "cancelling the daily homework completely", "giving the student longer sleeping hours", "removing all the exams of the term"], answer: 0, page: "٩٧",
      explain: "الكتاب (ص ٩٧): «Time management also allows you to have free time to relax or do hobbies, which is essential for maintaining a healthy mind»." });
  q({ q: "According to the passage, without managing time well you might …………………… .",
      options: ["rush to finish your assignments or forget important tasks", "finish the assignments long before the deadline", "have a lot more free time for hobbies and rest", "organize your studying better than you did before"], answer: 0, page: "٩٧",
      explain: "الكتاب (ص ٩٧): «Without managing time well, you might find yourself rushing to complete assignments or forgetting important tasks»." });

  /* المقالي: تدريب ٤ (ص ٩٥) */
  e({ q: "Write a paragraph describing the differences between \"Study wasting time\" and \"Study saving time\".", page: "٩٥",
      model: "نموذج إجابة مقبول: Study saving time starts with a plan: the student decides what to study first, closes the phone, and works in short focused periods, so one hour gives one hour of learning. Study wasting time has no plan: the student opens the book, moves between subjects, answers messages and starts again many times, so the same hour gives only a few minutes of real work. A student who saves time finishes the lesson and still has free time to rest, while a student who wastes time reaches the exam night with the whole lesson still waiting. The difference appears clearly in the results: the first student remembers what he studied, and the second one feels that he studied but cannot remember anything.",
      rubric: [ { point: "ذكر اختلافين واضحين على الأقل", mark: 2 },
                { point: "فقرة مترابطة بأمثلة من الدرس", mark: 1 },
                { point: "سلامة اللغة وترابط الفقرة", mark: 1 },
                { point: "عدم الخلط بين التشابه والاختلاف", mark: 1 } ] });

})();
