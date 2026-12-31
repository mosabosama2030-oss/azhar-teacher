/* بنك أسئلة: المستوى الرفيع — الوحدة الرابعة «Human Brain»، ٣١ ديسمبر ٢٠٢٦.
   المصدر: «ENGLISH for Al-Azhar Gen Z — Preparatory Three — Term 1 — Student's Book (A-LEVEL)»،
   قطاع المعاهد الأزهرية — الوحدة الرابعة ص ١٣١–١٩٠، ورقم الصفحة المطبوعة هو المرجع.
   الصح/خطأ في questions، والمقالي في essays بنموذج إجابة وrubric مجموعه ٥.
   الدرس الأول (ص ١٣٢–١٤٨) مكتمل هنا؛ الدرسان الثاني والثالث يُضافان في دفعة لاحقة. */
(function () {
  var Q = (window.QUIZZES = window.QUIZZES || {});
  var t = (Q.advanced = Q.advanced || {
    title: "المستوى الرفيع",
    subjectId: "advanced",
    source: "ENGLISH for Al-Azhar Gen Z — Preparatory Three (A-LEVEL)، قطاع المعاهد الأزهرية"
  });
  t.questions = t.questions || [];
  t.essays = t.essays || [];
  var SRC = "ENGLISH for Al-Azhar Gen Z — Preparatory Three — Student's Book (A-LEVEL)، قطاع المعاهد الأزهرية";

  function q(o) {
    o.source = SRC + " — ص " + o.page;
    t.questions.push(o);
  }
  function e(o) {
    o.type = "essay";
    o.source = SRC + " — ص " + o.page;
    t.essays.push(o);
  }

  /* ---- المفردات: مرادفات ومضادات (ص ١٣٢، ١٣٦) ---- */
  q({ q: "In Lesson 1, the word \"neurons\" is closest in meaning to …………………… .",
      options: ["nerve cells", "brain lobes", "chemical messengers", "protective layers"], answer: 0, page: "١٣٢",
      explain: "الكتاب (ص ١٣٢): «Neurons — nerve cells»، وفيه: «The brain is made up of billions of nerve cells called neurons»." });
  q({ q: "In Lesson 1, the word \"protected\" is the opposite to …………………… .",
      options: ["exposed", "shielded", "safeguarded", "cushioned"], answer: 0, page: "١٣٦",
      explain: "الكتاب (ص ١٣٦): مضاد (protected) هو (exposed)، أما shielded و safeguarded و cushioned فمرادفات." });
  q({ q: "In Lesson 1, the word \"complex\" is the opposite to …………………… .",
      options: ["simple", "intricate", "compound", "difficult"], answer: 0, page: "١٣٦",
      explain: "الكتاب (ص ١٣٦): مضاد (complex) هو (simple)." });
  q({ q: "In Lesson 1, the word \"capabilities\" is closest in meaning to …………………… .",
      options: ["abilities", "limitations", "possibilities", "vulnerabilities"], answer: 0, page: "١٣٦",
      explain: "الكتاب (ص ١٣٦): مرادف (capabilities) هو (abilities)، و limitations عكسها." });
  q({ q: "In Lesson 1, the word \"study\" in the text is closest in meaning to …………………… .",
      options: ["investigate", "perform", "understand", "appreciate"], answer: 0, page: "١٣٦",
      explain: "الكتاب (ص ١٣٦): مرادف (study) في النص هو (investigate)." });
  q({ q: "In Lesson 1, \"researchers\" means …………………… .",
      options: ["people who study a subject carefully to discover new facts", "people who teach the same lesson to many classes", "people who treat patients in a hospital every day", "people who write stories for newspapers and magazines"], answer: 0, page: "١٣٢",
      explain: "الكتاب (ص ١٣٢) يورد (Researchers) في جدول المفردات، وفي النص (ص ١٣٤): «Scientists and researchers continue to explore its mysteries»." });
  q({ q: "In Lesson 1, \"frontal\" is used in the text to describe …………………… .",
      options: ["the lobe located at the front of the brain", "the lobe located at the back of the brain", "the lobe located at the top of the brain", "the lobe located on the sides of the brain"], answer: 0, page: "١٣٢",
      explain: "الكتاب (ص ١٣٢) يورد (Frontal)، وفي النص (ص ١٣٤): «The frontal lobe, located at the front of the brain»." });

  /* ---- القراءة: نص الدماغ (ص ١٣٣–١٣٤) ---- */
  q({ q: "According to the text, the human brain is described as …………………… .",
      options: ["the command center of our body that controls everything we do", "a small organ that only controls movement of the body", "a bony structure that protects the nervous system only", "a group of muscles that work together during the day"], answer: 0, page: "١٣٣",
      explain: "الكتاب (ص ١٣٣): «The human brain is an incredible organ that controls everything we do. It is the command center of our body»." });
  q({ q: "The brain is made up of billions of …………………… .",
      options: ["nerve cells called neurons", "chemical messengers called neurotransmitters", "protective layers called meninges", "bony plates called the skull"], answer: 0, page: "١٣٣",
      explain: "الكتاب (ص ١٣٣): «The brain is made up of billions of nerve cells called neurons»." });
  q({ q: "Neurons communicate with each other through …………………… .",
      options: ["electrical signals and chemical messengers", "bones and muscles of the human body", "blood vessels and the spinal cord only", "the skull and the cerebrospinal fluid"], answer: 0, page: "١٣٣",
      explain: "الكتاب (ص ١٣٣): «These neurons communicate with each other through electrical signals and chemical messengers»." });
  q({ q: "The chemical messengers that carry messages between neurons are called …………………… .",
      options: ["neurotransmitters", "neuroplasticity", "the meninges", "the hippocampus"], answer: 0, page: "١٣٣",
      explain: "الكتاب (ص ١٣٣): «chemical messengers called neurotransmitters»." });
  q({ q: "The brain's ability to change and adapt is known as …………………… .",
      options: ["neuroplasticity", "neurotransmitters", "cerebrospinal fluid", "the temporal lobe"], answer: 0, page: "١٣٣",
      explain: "الكتاب (ص ١٣٣): «One of the most fascinating things about the brain is its ability to change and adapt. This is known as neuroplasticity»." });
  q({ q: "When we learn something new, the brain …………………… .",
      options: ["forms new connections between neurons that become stronger with practice", "stops using the neurons that were used before in the past in the brain", "loses some of its neurons and cannot replace them again", "sends the new information to the muscles of the body"], answer: 0, page: "١٣٣",
      explain: "الكتاب (ص ١٣٣): «our brain forms new connections between neurons. These connections become stronger with practice»." });
  q({ q: "The frontal lobe is responsible for …………………… .",
      options: ["decision-making, problem-solving, and controlling our emotions", "processing sensory information like touch and temperature", "vision and the recognition of shapes and colours", "sound and language and the formation of memories"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «The frontal lobe … is responsible for decision-making, problem-solving, and controlling our emotions»." });
  q({ q: "The parietal lobe helps us process …………………… .",
      options: ["sensory information like touch and temperature", "decision-making and controlling of emotions", "vision and the images that we see around us", "sound and language and the memories of the past"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «The parietal lobe, located at the top of the brain, helps us process sensory information like touch and temperature»." });
  q({ q: "The occipital lobe is responsible for …………………… .",
      options: ["vision", "hearing", "memory", "emotions"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «The occipital lobe, at the back of the brain, is responsible for vision»." });
  q({ q: "The temporal lobe helps us process …………………… .",
      options: ["sound and language", "vision and colours", "touch and temperature", "movement and balance"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «the temporal lobe, on the sides of the brain, helps us process sound and language»." });
  q({ q: "The hippocampus is vital for …………………… .",
      options: ["memory formation and learning", "vision and eye movement", "controlling the body temperature", "protecting the brain from injuries"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «the hippocampus, which is vital for memory formation and learning»." });
  q({ q: "When we remember something, the hippocampus …………………… .",
      options: ["retrieves information from different parts of the brain and brings it together", "stores the information in the skull and keeps it without change in the brain", "sends the information to the muscles so that we can move", "replaces the neurons that were lost during the injury"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «the hippocampus retrieves information from different parts of the brain and brings it together»." });
  q({ q: "The brain is protected by a bony structure called …………………… .",
      options: ["the skull", "the meninges", "the hippocampus", "the spinal cord"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «The brain is protected by a bony structure called the skull, which acts as a shield»." });
  q({ q: "The protective layer that surrounds the brain is called …………………… .",
      options: ["the meninges", "the skull", "the neurons", "the lobes"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «It is also surrounded by a protective layer called the meninges»." });
  q({ q: "The brain is cushioned by …………………… .",
      options: ["cerebrospinal fluid", "the bony skull", "the frontal lobe", "the nerve cells"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «cushioned by cerebrospinal fluid»." });
  q({ q: "A concussion is mentioned in the text as an example of …………………… .",
      options: ["traumatic brain injuries that can have long-lasting effects", "a protective layer that surrounds the human brain every day", "a chemical messenger between the nerve cells", "a part of the brain responsible for vision"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «Traumatic brain injuries, such as concussions, can have long-lasting effects on a person's cognitive abilities and behavior»." });
  q({ q: "According to the text, understanding the human brain is described as …………………… .",
      options: ["a complex and ongoing field of study for scientists", "a finished subject that scientists know everything about", "an easy task that students can do without any study", "a small part of the study of the human muscles"], answer: 0, page: "١٣٤",
      explain: "الكتاب (ص ١٣٤): «Understanding the human brain is a complex and ongoing field of study»." });

  /* ---- استراتيجية التلخيص (ص ١٣٨) ---- */
  q({ q: "A clear, accurate summary only gives …………………… .",
      options: ["the vital information, leaving out any extra irrelevant details", "all the details of the text in the same order of the original", "the writer's opinion about the subject of the whole text", "the examples and the numbers that appear in the whole text"], answer: 0, page: "١٣٨",
      explain: "الكتاب (ص ١٣٨): «A clear, accurate summary only gives the vital information from a text. Any extra, irrelevant details are left out»." });
  q({ q: "Before you summarize a text, you must …………………… .",
      options: ["read the text carefully and understand the whole text first", "write the summary in your own words without reading it", "count the number of the paragraphs in the whole text", "look only at the first line and the last line of it"], answer: 0, page: "١٣٨",
      explain: "الكتاب (ص ١٣٨): «You can't summarize if you haven't read the text carefully»." });
  q({ q: "When you write a summary, you should write …………………… .",
      options: ["only the number of words you are allowed, and no more", "as many words as you can to cover all the details", "the same number of words as the original whole text", "a fixed number of words whatever the task asks for"], answer: 0, page: "١٣٨",
      explain: "الكتاب (ص ١٣٨): «Write only the number of words you are allowed – no more»." });
  q({ q: "Looking at the title and the author's name before summarizing helps you …………………… .",
      options: ["find extra information that could be relevant to the text", "choose the number of the words of your summary", "know the date when the text was written and printed", "decide whether the text is easy or difficult to read"], answer: 0, page: "١٣٨",
      explain: "الكتاب (ص ١٣٨): «See what the title is, and look for any extra information on the paper which could be relevant, like the author's name»." });

  /* ---- بناء الكلمات: العائلات (ص ١٣٩–١٤٠) ---- */
  q({ q: "Word families are formed by …………………… .",
      options: ["adding affixes, prefixes or suffixes, or changing the base word", "translating the words into another language completely", "writing the words in a different order in the sentence", "changing the tense of the sentence from past to present"], answer: 0, page: "١٣٩",
      explain: "الكتاب (ص ١٣٩): «Word families are formed by adding affixes; prefixes or suffixes, or by making changes to the base word itself»." });
  q({ q: "The adjective that belongs to the family of the verb \"act\" is …………………… .",
      options: ["active", "actively", "action", "actor"], answer: 0, page: "١٣٩",
      explain: "الكتاب (ص ١٣٩): جدول العائلة يضع (Active) في خانة الصفة، و (Actively) في خانة الحال، و (Action / Actor) في خانة الاسم." });
  q({ q: "The adverb that belongs to the family of the verb \"act\" is …………………… .",
      options: ["actively", "active", "action", "actress"], answer: 0, page: "١٣٩",
      explain: "الكتاب (ص ١٣٩): (Actively) في خانة الحال من عائلة (Act)." });
  q({ q: "The word \"inactive\" means …………………… .",
      options: ["not active", "very active", "acting again", "full of action"], answer: 0, page: "١٣٩",
      explain: "الكتاب (ص ١٣٩): السابقة (in-) في جدول العائلة تعطي (inactive) بمعنى غير نشط." });

  /* ---- التشبيه في اللغة (ص ١٤٠–١٤٢) ---- */
  q({ q: "An analogy is …………………… .",
      options: ["a comparison that highlights similarities between two different things", "a short story that teaches a lesson at the end of it in the whole text", "a list of words that have the same meaning in a text", "a group of sentences that describe one person only"], answer: 0, page: "١٤٠",
      explain: "الكتاب (ص ١٤٠): «An analogy is a comparison that highlights similarities between two different things»." });
  q({ q: "According to the lesson, \"The brain is like a library\" is …………………… .",
      options: ["an analogy used with the word brain in speaking", "a definition of the hippocampus in the brain", "a summary of the whole reading passage", "a collocation of the noun brain with a verb"], answer: 0, page: "١٤١",
      explain: "الكتاب (ص ١٤١): «There are many analogies used with the word brain … The brain is like a library, filled with countless books of knowledge and memories»." });
  q({ q: "The analogy \"The brain is like a conductor leading an orchestra\" shows that the brain …………………… .",
      options: ["coordinates different sections to create harmonious thoughts and actions", "keeps all the information in one place without any changes", "sends the information to the body through the blood vessels", "protects itself from the injuries by a layer of the meninges only"], answer: 0, page: "١٤١",
      explain: "الكتاب (ص ١٤١): «The brain is like a conductor leading an orchestra, coordinating the different sections to create harmonious thoughts and actions»." });

  /* ---- الاستماع: الذاكرة في الحاسوب الخارق (ص ١٤٣) ---- */
  q({ q: "In a supercomputer, long-term storage devices such as HDDs or SSDs are used to …………………… .",
      options: ["store vast amounts of data that are not immediately needed", "keep the data that the processor needs at the same moment", "replace the cache memory that works with the processor", "send the data to the brain of the user of the computer"], answer: 0, page: "١٤٣",
      explain: "الكتاب (ص ١٤٣): «Supercomputers also utilize long-term storage devices, such as hard disk drives (HDDs) or solid-state drives (SSDs), to store vast amounts of data that are not immediately needed»." });
  q({ q: "Compared with cache or RAM, storage devices have …………………… .",
      options: ["larger capacities but slower access speeds", "smaller capacities but faster access speeds", "larger capacities and faster access speeds", "the same capacity and the same access speed"], answer: 0, page: "١٤٣",
      explain: "الكتاب (ص ١٤٣): «These devices have larger capacities, but slower access speeds compared to cache or RAM»." });
  q({ q: "According to the text, the brain's memory function involves …………………… .",
      options: ["encoding, storage, and retrieval through neural connections and pathways", "caching, ram, and storage like the memory of a supercomputer", "the frontal lobe, the skull, and the cerebrospinal fluid only only", "eating, sleeping, and doing exercise every day of the week"], answer: 0, page: "١٤٣",
      explain: "الكتاب (ص ١٤٣): «It involves processes like encoding, storage, and retrieval through neural connections and pathways»." });

  /* ---- المتلازمات اللفظية (ص ١٤٤) ---- */
  q({ q: "Collocation in English refers to …………………… .",
      options: ["how certain words naturally go together", "how words change their meaning over time", "how sentences are divided into paragraphs", "how letters are pronounced in a word"], answer: 0, page: "١٤٤",
      explain: "الكتاب (ص ١٤٤): «Collocation in English refers to how certain words naturally go together»." });
  q({ q: "\"Completely satisfied\" is an example of …………………… .",
      options: ["an adverb + adjective collocation", "an adjective + noun collocation", "a verb + adverb collocation", "a noun + verb collocation"], answer: 0, page: "١٤٤",
      explain: "الكتاب (ص ١٤٤): «adverb + adjective collocation: completely satisfied»." });
  q({ q: "\"Excruciating pain\" is an example of …………………… .",
      options: ["an adjective + noun collocation", "an adverb + adjective collocation", "a verb + preposition collocation", "a noun + noun collocation"], answer: 0, page: "١٤٤",
      explain: "الكتاب (ص ١٤٤): «adjective + noun collocations: excruciating pain»." });
  q({ q: "\"Burst into tears\" is an example of …………………… .",
      options: ["a verb + expression with preposition collocation", "a verb + adverb collocation", "a noun + verb collocation", "an adverb + adjective collocation in English"], answer: 0, page: "١٤٤",
      explain: "الكتاب (ص ١٤٤): «verb + expression with preposition collocations: burst into tears»." });
  q({ q: "\"Lions roar\" is an example of …………………… .",
      options: ["a noun + verb collocation", "a verb + noun collocation", "a noun + noun collocation", "an adjective + noun collocation"], answer: 0, page: "١٤٤",
      explain: "الكتاب (ص ١٤٤): «noun + verb collocations: lions roar»." });
  q({ q: "An adverb-adjective collocation is used to …………………… .",
      options: ["explain a purpose, ascribe degree, or other qualities to an adjective", "change the tense of the sentence from past to future in the sentence", "replace the adjective with a noun in the sentence", "join two independent sentences with a conjunction"], answer: 0, page: "١٤٤",
      explain: "الكتاب (ص ١٤٤): «Adverb-Adjective collocation … They are used to explain a purpose, ascribe degree, or other qualities to an adjective»." });

  /* ---- تدريب المتلازمات (ص ١٤٥) ---- */
  q({ q: "By the end of the day, the workers were …………………… exhausted.",
      options: ["physically", "widely", "highly", "constantly"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): تدريب المتلازمات — (physically exhausted) هي المتلازمة الصحيحة من الصندوق." });
  q({ q: "The brain is the …………………… complex part of the human body.",
      options: ["most", "badly", "deeply", "widely"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): (the most complex part) هي المتلازمة الصحيحة." });
  q({ q: "The price of many products is …………………… changing.",
      options: ["constantly", "highly", "deeply", "most"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): (constantly changing) هي المتلازمة الصحيحة." });
  q({ q: "This medicine is …………………… available, so you should have no trouble finding it.",
      options: ["widely", "badly", "deeply", "physically"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): (widely available) هي المتلازمة الصحيحة." });
  q({ q: "The staff at Al-Hussain hospital are …………………… qualified in brain surgery.",
      options: ["highly", "widely", "badly", "constantly"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): (highly qualified) هي المتلازمة الصحيحة." });
  q({ q: "Fifteen people were …………………… injured in a bus accident.",
      options: ["badly", "deeply", "widely", "most"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): (badly injured) هي المتلازمة الصحيحة." });
  q({ q: "The brain and the body are …………………… connected. They work together.",
      options: ["deeply", "most", "badly", "widely"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): (deeply connected) هي المتلازمة الصحيحة." });

  /* ---- الأزمنة البسيطة (ص ١٤٥–١٤٦) ---- */
  q({ q: "\"Water boils at 100 degrees Celsius\" is an example of the present simple used for …………………… .",
      options: ["general truths", "scheduled events", "historical narratives", "instant decisions"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): جدول الأزمنة — Present Simple: General Truths «Water boils at 100 degrees Celsius»." });
  q({ q: "\"The train departs at 9:00 AM sharp\" is an example of the present simple used for …………………… .",
      options: ["scheduled events", "general truths", "finished actions", "future in the past"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): Present Simple — Scheduled Events «The train departs at 9:00 AM sharp»." });
  q({ q: "\"Shakespeare writes plays that continue to captivate audiences worldwide\" is an example of …………………… .",
      options: ["the historical present", "the past habitual action", "the future in the past", "an instant decision"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): Present Simple — Historical Present «Shakespeare writes plays that continue to captivate audiences worldwide»." });
  q({ q: "\"She would always go for a run before sunrise when she lived in the countryside\" is an example of …………………… .",
      options: ["past habitual actions", "finished actions", "general truths", "scheduled events"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): Past Simple — Past Habitual Actions «She would always go for a run before sunrise when she lived in the countryside»." });
  q({ q: "\"Galileo discovered the moons of Jupiter in 1610\" is an example of …………………… .",
      options: ["historical narratives", "past habitual actions", "predictions", "instant decisions"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): Past Simple — Historical Narratives «Galileo discovered the moons of Jupiter in 1610»." });
  q({ q: "\"He told me he would visit me the following day\" is an example of …………………… .",
      options: ["future in the past", "instant decisions", "general truths", "past habitual actions"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): Future Simple — Future in the Past «He told me he would visit me the following day»." });
  q({ q: "\"I don't feel like cooking tonight, so I'll order takeout instead\" is an example of …………………… .",
      options: ["an instant decision", "a prediction", "a scheduled event", "a historical narrative"], answer: 0, page: "١٤٥",
      explain: "الكتاب (ص ١٤٥): Future Simple — Instant Decisions «I don't feel like cooking tonight, so I'll order takeout instead»." });
  q({ q: "She …………………… French three years ago before moving to Paris.",
      options: ["studied", "studies", "study", "will study"], answer: 0, page: "١٤٦",
      explain: "الكتاب (ص ١٤٦) تدريب (13): الحدث منتهٍ في الماضي مع (three years ago)، فالصواب (studied)." });
  q({ q: "We …………………… basketball every Saturday at the local park.",
      options: ["play", "plays", "played", "will play"], answer: 0, page: "١٤٦",
      explain: "الكتاب (ص ١٤٦) تدريب (13): عادة متكررة مع (every Saturday)، فالصواب (play)." });
  q({ q: "Next year, they …………………… all the major tourist attractions in the city.",
      options: ["will visit", "visit", "visited", "visits"], answer: 0, page: "١٤٦",
      explain: "الكتاب (ص ١٤٦) تدريب (13): زمن مستقبل مع (Next year)، فالصواب (will visit)." });
  q({ q: "The Earth …………………… around the sun.",
      options: ["revolves", "revolved", "will revolve", "revolve"], answer: 0, page: "١٤٧",
      explain: "الكتاب (ص ١٤٧) تدريب (14): حقيقة عامة، فالصواب المضارع البسيط (revolves)." });
  q({ q: "The train …………………… at 8:30 AM tomorrow.",
      options: ["departs", "departed", "will departed", "depart"], answer: 0, page: "١٤٧",
      explain: "الكتاب (ص ١٤٧) تدريب (14): حدث مجدول، فالصواب المضارع البسيط (departs)." });
  q({ q: "Leonardo da Vinci …………………… the Mona Lisa in the 16th century.",
      options: ["painted", "paints", "will paint", "paint"], answer: 0, page: "١٤٧",
      explain: "الكتاب (ص ١٤٧) تدريب (14): سرد تاريخي، فالصواب الماضي البسيط (painted)." });

  /* ---- كتابة اليوميات (ص ١٤٧–١٤٨) ---- */
  q({ q: "The diary introduction includes …………………… .",
      options: ["date and time, setting or location, and mood or emotion", "title, thesis statement, and a list of references", "salutation, body paragraphs, and a formal signature", "topic sentence, evidence, and a concluding sentence"], answer: 0, page: "١٤٧",
      explain: "الكتاب (ص ١٤٧): «The diary introduction includes: A. Date and Time. B. Setting or Location. C. Mood or Emotion»." });
  q({ q: "Diary writing is best described as …………………… .",
      options: ["a personal form of writing about a person's own life or a situation", "a formal report written for a company or a school", "an argumentative essay supported with facts and evidence", "a summary of a long text written in a limited number of words"], answer: 0, page: "١٤٧",
      explain: "الكتاب (ص ١٤٧): «Diary writing is a personal form of writing where a person maintains a diary to write about his/her personal life or a situation»." });

  /* ---- المقالي ---- */
  e({ q: "Explain what neuroplasticity means and how the brain changes when we learn something new.", page: "١٣٣",
      model: "Neuroplasticity is the brain's ability to change and adapt. When we learn something new, like riding a bike or playing a musical instrument, the brain forms new connections between neurons, and these connections become stronger with practice, which makes it easier for us to perform the task.",
      rubric: [ { point: "تعريف neuroplasticity بأنها قدرة الدماغ على التغير والتكيف", mark: 2 },
                { point: "ذكر تكوّن روابط جديدة بين الخلايا العصبية عند تعلم شيء جديد", mark: 2 },
                { point: "ذكر أن هذه الروابط تقوى بالتكرار فيسهل أداء المهارة", mark: 1 } ] });
  e({ q: "Mention the four lobes of the brain, the place of each one, and its main function.", page: "١٣٤",
      model: "The frontal lobe is at the front of the brain and is responsible for decision-making, problem-solving, and controlling emotions. The parietal lobe is at the top and helps us process sensory information like touch and temperature. The occipital lobe is at the back and is responsible for vision. The temporal lobe is on the sides and helps us process sound and language.",
      rubric: [ { point: "ذكر الفص الجبهي ومكانه ووظيفته", mark: 1.5 },
                { point: "ذكر الفص الجداري ومكانه ووظيفته", mark: 1 },
                { point: "ذكر الفص القفوي ومكانه ووظيفته", mark: 1.5 },
                { point: "ذكر الفص الصدغي ومكانه ووظيفته", mark: 1 } ] });
  e({ q: "What is the function of the hippocampus, and how is the brain protected from injury?", page: "١٣٤",
      model: "The hippocampus is vital for memory formation and learning: when we remember something, it retrieves information from different parts of the brain and brings it together. The brain is protected by the skull, a bony structure that acts as a shield, and it is surrounded by a protective layer called the meninges and cushioned by cerebrospinal fluid; despite that, it is still vulnerable to injuries such as concussions.",
      rubric: [ { point: "ذكر وظيفة الحصين في تكوين الذاكرة والتعلم واسترجاع المعلومات", mark: 2 },
                { point: "ذكر الجمجمة والسحايا والسائل الدماغي الشوكي في الحماية", mark: 2 },
                { point: "الإشارة إلى أن الدماغ يظل عرضة للإصابات كالارتجاج", mark: 1 } ] });
  e({ q: "Write a diary introduction about a day you spent in a place you preferred, using the three elements the book mentions.", page: "١٤٨",
      model: "Accepted answer: a short diary introduction that opens with a date and time, describes the setting or location of the day, and expresses the writer's mood or emotion, in a personal tone. Example: «12th – October – 2026. Dear Diary, yesterday was a special day; the sun was rising over my grandfather's farm and the air was fresh. I was filled with excitement as I wrote about the day I spent there with my family.»",
      rubric: [ { point: "ذكر التاريخ والوقت في أول الكتابة", mark: 1.5 },
                { point: "وصف المكان أو الموقع الذي قضى فيه اليوم", mark: 2 },
                { point: "التعبير عن الحالة النفسية أو الشعور", mark: 1.5 } ] });
  /* ================= الدرس الثاني: A Sound Mind in a Sound Body (ص ١٤٩–١٦١) ================= */

  /* ---- المفردات (ص ١٥٠–١٥١) ---- */
  q({ q: "In Lesson 2, a \"sound mind\" means …………………… .",
      options: ["a healthy, rational, and stable mental state linked to good judgment", "a mind that can solve difficult mathematical problems quickly", "a mind that never feels any stress or pressure in daily life", "a mind that depends completely on the health of the body only"], answer: 0, page: "١٥٠",
      explain: "الكتاب (ص ١٥٠): تعريف (Sound mind): «Having a healthy, rational, and stable mental state, often associated with good judgment and emotional well-being»." });
  q({ q: "In Lesson 2, \"mental well-being\" is defined as …………………… .",
      options: ["the state of emotional and psychological health and the ability to cope with stress", "the state of the body when it is free from all kinds of physical illnesses", "the ability to memorize information quickly and remember it for a long time", "the habit of doing exercise every day and eating healthy food regularly"], answer: 0, page: "١٥٠",
      explain: "الكتاب (ص ١٥٠): تعريف (Mental wellbeing): «The state of emotional and psychological health, where a person experiences positive emotions, resilience, and the ability to cope with stress and challenges effectively»." });
  q({ q: "In Lesson 2, the verb \"prioritize\" means …………………… .",
      options: ["to put things in order of importance and deal with the most important first", "to finish all the tasks at the same time without any order at all", "to leave the important tasks and start with the easiest ones first", "to give the same time and attention to every task on the list"], answer: 0, page: "١٥٠",
      explain: "الكتاب (ص ١٥٠): تعريف (Prioritize): «to put things in order of importance and deal with the most important things first»." });
  q({ q: "In Lesson 2, \"nurturing\" means …………………… .",
      options: ["to care for and encourage the growth or development of something", "to stop something from growing or developing any further", "to measure the size and the weight of something exactly", "to replace something old with something new and modern"], answer: 0, page: "١٥٠",
      explain: "الكتاب (ص ١٥٠): تعريف (Nurturing): «To care for and encourage the growth or development of something»." });
  q({ q: "In Lesson 2, \"mindfulness\" is …………………… .",
      options: ["a mental state of being fully present and aware of one's thoughts without judgment", "a mental state of thinking about the future and planning for the next years", "a way of training the body to do hard physical exercises every morning", "a method of memorizing long texts by repeating them many times a day"], answer: 0, page: "١٥٠",
      explain: "الكتاب (ص ١٥٠): تعريف (Mindfulness): «A mental state of being fully present and aware of one's thoughts, feelings, bodily sensations, and surroundings without judgment»." });
  q({ q: "In Lesson 2, a \"symbiotic relationship\" is …………………… .",
      options: ["a mutually beneficial relationship where each party relies on the other for support", "a relationship in which one party gives and the other party only receives in the end", "a relationship that ends when one of the two parties becomes stronger", "a relationship between two parties that have no effect on each other"], answer: 0, page: "١٥٠",
      explain: "الكتاب (ص ١٥٠): تعريف (Symbiotic relationship): «A mutually beneficial relationship between two or more organisms or entities, where each party relies on the other for support and benefits»." });
  q({ q: "In Lesson 2, \"coping mechanisms\" are …………………… .",
      options: ["strategies and behaviors used to handle stress and difficult emotions", "medical treatments that cure the physical illnesses of the body", "exercises that make the muscles of the body stronger and bigger", "rules that organize the relationship between the family members"], answer: 0, page: "١٥١",
      explain: "الكتاب (ص ١٥١): تعريف (Coping mechanisms): «Strategies and behaviors that individuals use to handle stress, adversity, or difficult emotions, aiming to adapt and maintain their mental well-being»." });
  q({ q: "In Lesson 2, \"reciprocal\" means …………………… .",
      options: ["involving mutual action where both parties give and receive in return", "involving one party that gives without receiving anything back", "involving a change that happens only one time and never again", "involving two parties that compete to get more than each other"], answer: 0, page: "١٥١",
      explain: "الكتاب (ص ١٥١): تعريف (Reciprocal): «Involving mutual action or exchange, where both parties give and receive in return, creating a reciprocal relationship»." });
  q({ q: "In Lesson 2, \"cognitive abilities\" are …………………… .",
      options: ["mental processes related to learning, memory, attention, and problem-solving", "physical processes related to the movement of the muscles and the bones", "emotional processes related to controlling anger and fear in difficult times", "social processes related to building strong relationships with other people"], answer: 0, page: "١٥١",
      explain: "الكتاب (ص ١٥١): تعريف (Cognitive abilities): «Mental processes related to learning, memory, attention, problem-solving, and decision-making»." });
  q({ q: "In Lesson 2, \"emotional stability\" is …………………… .",
      options: ["the capacity to maintain a balanced emotional state and regulate emotions", "the capacity to hide all the feelings and never show them to others", "the capacity to change the emotions quickly according to the situation", "the capacity to feel happy all the time without any sad moments"], answer: 0, page: "١٥١",
      explain: "الكتاب (ص ١٥١): تعريف (Emotional stability): «The capacity to maintain a balanced emotional state, where one can manage and regulate emotions, even during challenging situations»." });

  /* ---- القراءة: نص (ص ١٥٢–١٥٤) ---- */
  q({ q: "In a general sense, \"a sound mind in a sound body\" is mostly about …………………… .",
      options: ["the interrelationship between physical and mental health", "the benefits of physical fitness for the muscles of the body", "the difference between physical health and mental health", "the importance of a balanced diet for the students at school"], answer: 0, page: "١٥١",
      explain: "الكتاب (ص ١٥١) تدريب (3): الإجابة الصحيحة هي (C) «the interrelationship between physical and mental health»." });
  q({ q: "The two main aspects of well-being discussed in the text are …………………… .",
      options: ["physical health and mental health", "physical fitness and emotional stability", "exercise and diet", "exercise and mindfulness"], answer: 0, page: "١٥١",
      explain: "الكتاب (ص ١٥١) تدريب (3): الإجابة (A) «physical health and mental health»." });
  q({ q: "According to the passage, physical health and mental health …………………… .",
      options: ["positively influence each other in a reciprocal relationship", "are mostly unrelated to each other in daily life", "are related in a way that is indirect and very weak", "are not equal because physical health is more important"], answer: 0, page: "١٥٢",
      explain: "الكتاب (ص ١٥٢) تدريب (3): الإجابة (C) «They positively influence each other in a reciprocal relationship»." });
  q({ q: "\"A sound mind in a sound body\" is described in the passage as …………………… .",
      options: ["an age-old saying that emphasizes both physical and mental well-being", "a modern scientific rule that was discovered in the last century", "a rule that is used only in the treatment of the physical illnesses", "a saying that is used only by the athletes in the sports competitions"], answer: 0, page: "١٥٢",
      explain: "الكتاب (ص ١٥٢): «Having a sound mind in a sound body is an age-old saying that emphasizes the significance of maintaining both physical and mental well-being»." });
  q({ q: "Endorphins are described in the text as …………………… .",
      options: ["natural mood boosters released by regular exercise", "chemical medicines that treat the mental illnesses", "a kind of food that gives the body a lot of energy", "a part of the brain responsible for the memory"], answer: 0, page: "١٥٣",
      explain: "الكتاب (ص ١٥٣): «releases endorphins, which are natural mood boosters»." });
  q({ q: "Engaging in physical activities improves blood circulation, which leads to …………………… .",
      options: ["better brain function and enhanced cognitive abilities", "a slower heartbeat and a lower body temperature", "more stress and less ability to focus on the study", "a longer time of sleep and more tiredness in the day"], answer: 0, page: "١٥٣",
      explain: "الكتاب (ص ١٥٣): «Engaging in physical activities also improves blood circulation, leading to better brain function and enhanced cognitive abilities»." });
  q({ q: "Mental health, according to the passage, involves …………………… .",
      options: ["maintaining emotional stability, managing stress, and developing coping mechanisms", "lifting heavy weights and running long distances every single day every single day", "eating a lot of healthy food and sleeping for long hours at night", "memorizing the school subjects and getting high marks in exams"], answer: 0, page: "١٥٣",
      explain: "الكتاب (ص ١٥٣): «Mental health involves maintaining emotional stability, managing stress, and developing coping mechanisms»." });
  q({ q: "Which activities does the passage mention as promoting mental well-being?",
      options: ["reading, writing, or practicing mindfulness", "jogging, swimming, or playing sports", "eating, sleeping, or watching television", "travelling, shopping, or meeting new people"], answer: 0, page: "١٥٣",
      explain: "الكتاب (ص ١٥٣): «Engaging in activities that promote mental well-being, such as reading, writing, or practicing mindfulness, can help reduce anxiety»." });
  q({ q: "The passage describes the connection between physical and mental health as …………………… .",
      options: ["reciprocal", "one-sided", "irrelevant", "temporary"], answer: 0, page: "١٥٤",
      explain: "الكتاب (ص ١٥٤): «The connection between physical and mental health is reciprocal»." });
  q({ q: "When we take care of our bodies, according to the text, we …………………… .",
      options: ["feel more confident, which positively impacts our mental state", "become more tired, which negatively impacts our mental state", "lose interest in the hobbies that we used to practice", "need more sleep and less activity during the whole day"], answer: 0, page: "١٥٤",
      explain: "الكتاب (ص ١٥٤): «When we take care of our bodies, we feel more confident, which positively impacts our mental state»." });
  q({ q: "According to the conclusion of the passage, a harmonious balance between the two aspects of well-being is key to …………………… .",
      options: ["leading a fulfilling and successful life", "getting the highest marks in all the school subjects", "avoiding all the illnesses of the body for a long time", "training the brain to memorize more information every day"], answer: 0, page: "١٥٤",
      explain: "الكتاب (ص ١٥٤): «Striving for a harmonious balance between these two aspects of our well-being is key to leading a fulfilling and successful life»." });

  /* ---- مرادفات من السياق (ص ١٥٧) ---- */
  q({ q: "In \"Engaging in physical activities also enhances blood circulation\", the word \"enhances\" is closest in meaning to …………………… .",
      options: ["improves", "stimulates", "advances", "reduces"], answer: 0, page: "١٥٧",
      explain: "الكتاب (ص ١٥٧) تدريب (6): مرادف (enhances) في السياق هو (improves)." });
  q({ q: "In \"allowing individuals to focus on their mental well-being without being interfered with by physical ailments\", the word \"ailments\" means …………………… .",
      options: ["illness", "effort", "interest", "activity"], answer: 0, page: "١٥٧",
      explain: "الكتاب (ص ١٥٧) تدريب (6): (ailments) بمعنى (illness)." });
  q({ q: "In \"The connection between physical and mental health is reciprocal\", the word \"reciprocal\" is closest in meaning to …………………… .",
      options: ["mutual", "reversed", "conflicting", "single"], answer: 0, page: "١٥٧",
      explain: "الكتاب (ص ١٥٧) تدريب (6): (reciprocal) بمعنى (mutual)." });
  q({ q: "In \"Striving for a harmonious balance between these two aspects\", the word \"striving\" means …………………… .",
      options: ["exerting efforts towards", "reaching for for it", "giving up", "waiting for"], answer: 0, page: "١٥٧",
      explain: "الكتاب (ص ١٥٧) تدريب (6): (Striving for) بمعنى (Exerting efforts towards)." });
  q({ q: "In \"Taking care of our physical health is essential for upholding a sound mind\", the word \"essential\" means …………………… .",
      options: ["crucial for", "necessary for", "obligation for", "useful for"], answer: 0, page: "١٥٧",
      explain: "الكتاب (ص ١٥٧) تدريب (6): (essential) بمعنى (crucial for)." });

  /* ---- أدوات الربط (ص ١٥٨–١٥٩) ---- */
  q({ q: "Transitional devices are …………………… .",
      options: ["words and phrases that help connect ideas and sentences smoothly", "long sentences that explain the meaning of the difficult words", "the first sentence of every paragraph in a written text", "the punctuation marks that end the sentence in English writing"], answer: 0, page: "١٥٨",
      explain: "الكتاب (ص ١٥٨): «Transitional devices are words and phrases that help connect ideas and sentences together smoothly»." });
  q({ q: "Which group of transitions is used to show contrast?",
      options: ["however, on the other hand, yet, but", "first, second, next, then, finally", "because, since, therefore, thus", "similarly, also, as well, likewise"], answer: 0, page: "١٥٨",
      explain: "الكتاب (ص ١٥٨): «To contrast: however, on the other hand, still, yet, but, instead, in contrast and by contrast»." });
  q({ q: "Which group of transitions is used to show cause and effect?",
      options: ["because, since, therefore, as a result", "however, yet, but, instead", "first, next, then, finally", "overall, in conclusion, in summary"], answer: 0, page: "١٥٨",
      explain: "الكتاب (ص ١٥٨): «To show cause and effect: because, since, therefore, consequently, as a result, thus»." });
  q({ q: "\"I spent several years in Spain, …………………… I never learnt to speak Spanish.\"",
      options: ["yet", "despite", "and", "because"], answer: 0, page: "١٥٩",
      explain: "الكتاب (ص ١٥٩) تدريب (8): الصواب (yet) لأنها تفيد التقابل بين الإقامة الطويلة وعدم تعلم اللغة." });
  q({ q: "\"She found the job very tough. …………………… , she stayed at the company and was finally promoted.\"",
      options: ["Nevertheless", "And", "Though", "Because"], answer: 0, page: "١٥٩",
      explain: "الكتاب (ص ١٥٩) تدريب (8): الصواب (Nevertheless) لأنها تفيد التقابل." });
  q({ q: "\"They went to the beach …………………… the bad weather.\"",
      options: ["although", "and", "despite", "because"], answer: 0, page: "١٥٩",
      explain: "الكتاب (ص ١٥٩) تدريب (8): الصواب (although) لأن بعدها جملة اسمية كاملة." });
  q({ q: "\"He never went to university, …………………… getting top marks at school.\"",
      options: ["although", "in spite of", "nevertheless", "therefore"], answer: 0, page: "١٥٩",
      explain: "الكتاب (ص ١٥٩) تدريب (8): الصواب (although) لأن بعدها جملة." });
  q({ q: "\"She has recovered from the accident now …………………… she still feels scared when she goes anywhere in a car.\"",
      options: ["but", "despite", "in spite of", "because of"], answer: 0, page: "١٥٩",
      explain: "الكتاب (ص ١٥٩) تدريب (8): الصواب (but) لأن بعدها جملة كاملة." });

  /* ---- النطق (ص ١٦٠) ---- */
  q({ q: "A triphthong is …………………… .",
      options: ["a sequence of three different vowel qualities within a single syllable", "a combination of two consonant sounds inside one word", "a long vowel sound that is written with two letters only", "a stress pattern that falls on the last syllable of a word only"], answer: 0, page: "١٦٠",
      explain: "الكتاب (ص ١٦٠): «Triphthong is a type of vowel sounds that consist of a sequence of three different vowel qualities within a single syllable»." });
  q({ q: "Which word contains the triphthong /aʊə/ ?",
      options: ["flower", "employer", "player", "mower"], answer: 0, page: "١٦٠",
      explain: "الكتاب (ص ١٦٠): /aʊ/ + /ə/ = [aʊə] كما في hour و power، ومنها flower؛ أما employer و player و mower ففيها ثلاثيات أخرى." });

  /* ---- القابل والغير قابل للعد (ص ١٦٠–١٦١) ---- */
  q({ q: "Countable nouns refer to things that …………………… .",
      options: ["can be counted as individual units like book, chair, or apple", "cannot be counted at all like tea, water, or news", "are used only with the article (the) in the sentence", "are used only in the plural form in the English language"], answer: 0, page: "١٦٠",
      explain: "الكتاب (ص ١٦٠): «Countable nouns refer to things that can be counted as individual units, such as book, chair, or apple»." });
  q({ q: "Uncountable nouns refer to things that …………………… .",
      options: ["cannot be counted, such as tea, water, or news", "can be counted, such as books, chairs, or apples", "are always used with (a) or (an) before them", "are always written with a capital letter in English"], answer: 0, page: "١٦٠",
      explain: "الكتاب (ص ١٦٠): «Uncountable nouns refer to things that cannot be counted, such as tea, water, or news»." });
  q({ q: "The word \"much\" is used with …………………… .",
      options: ["uncountable nouns", "countable plural nouns", "countable singular nouns", "proper nouns only"], answer: 0, page: "١٦٠",
      explain: "الكتاب (ص ١٦٠): «much + [U]» أي مع غير القابل للعد." });
  q({ q: "The words \"some\" and \"any\" can be used with …………………… .",
      options: ["both countable and uncountable nouns", "countable nouns only in the plural", "uncountable nouns only in questions", "proper nouns and the names of the cities"], answer: 0, page: "١٦٠",
      explain: "الكتاب (ص ١٦٠): «some, any + [C/U]»." });
  q({ q: "Which of the following nouns is uncountable?",
      options: ["honey", "tomatoes", "carrots", "fingers"], answer: 0, page: "١٦١",
      explain: "الكتاب (ص ١٦١) تدريب القابل وغير القابل: (honey) غير قابل للعد [U]، و tomatoes و carrots و fingers قابلة للعد [C]." });
  q({ q: "Which of the following nouns is countable?",
      options: ["pens", "jam", "cheese", "flour"], answer: 0, page: "١٦١",
      explain: "الكتاب (ص ١٦١): (Pens) قابلة للعد [C]، و jam و cheese و flour غير قابلة للعد [U]." });

  /* ---- مقالي الدرس الثاني ---- */
  e({ q: "Explain the reciprocal relationship between physical and mental health as the passage describes it.", page: "١٥٤",
      model: "The connection between physical and mental health is reciprocal: when we take care of our bodies, we feel more confident, which positively impacts our mental state, and when we prioritize our mental well-being, we are more likely to make healthier choices for our bodies. This symbiotic relationship is crucial for leading a balanced and fulfilling life.",
      rubric: [ { point: "ذكر أن العلاقة متبادلة بين الصحة الجسمية والنفسية", mark: 2 },
                { point: "ذكر أثر العناية بالجسم على الحالة النفسية (الثقة)", mark: 1.5 },
                { point: "ذكر أثر العناية بالنفس على اختيارات الجسم الأصح", mark: 1.5 } ] });
  e({ q: "Mention four transitions used to show contrast, and use two of them in sentences of your own.", page: "١٥٨",
      model: "The transitions of contrast are: however, on the other hand, still, yet, but, instead, in contrast and by contrast. Example sentences: «I spent several years in Spain, yet I never learnt to speak Spanish.» / «She found the job very tough. Nevertheless, she stayed at the company and was finally promoted.»",
      rubric: [ { point: "ذكر أربع أدوات للتقابل من الكتاب", mark: 2.5 },
                { point: "استخدام أداتين في جملتين صحيحتين", mark: 2.5 } ] });
  e({ q: "What does the text recommend for a sound mind, and what does it recommend for a sound body?", page: "١٥٣",
      model: "For the body: regular exercise such as jogging, swimming, or playing sports, which releases endorphins and improves blood circulation and cognitive abilities, and healthy habits. For the mind: maintaining emotional stability, managing stress, developing coping mechanisms, and activities such as reading, writing, or practicing mindfulness, in addition to taking time for oneself, pursuing hobbies, and building strong relationships with friends and family.",
      rubric: [ { point: "ذكر وسائل صحة الجسم (الرياضة والانضباط الصحي)", mark: 2 },
                { point: "ذكر وسائل صحة النفس (الاستقرار والقراءة والتأمل والعلاقات)", mark: 2 },
                { point: "ربط ذلك بأثر كل منهما على الآخر", mark: 1 } ] });
  /* ================= الدرس الثالث: Keep Your Brain Healthy (ص ١٦٤–١٧٧) ================= */

  /* ---- المفردات (ص ١٦٤–١٦٥) ---- */
  q({ q: "In Lesson 3, the word \"vessels\" means …………………… .",
      options: ["tubes", "worried", "decrease", "filled"], answer: 0, page: "١٦٤",
      explain: "الكتاب (ص ١٦٤) تدريب (1): (Vessels) = (Tubes) أي الأوعية." });
  q({ q: "In Lesson 3, the word \"anxious\" means …………………… .",
      options: ["worried", "tubes", "encourage", "verdant"], answer: 0, page: "١٦٤",
      explain: "الكتاب (ص ١٦٤) تدريب (1): (Anxious) = (Worried)." });
  q({ q: "In Lesson 3, the word \"leafy\" means …………………… .",
      options: ["verdant", "filled", "decrease", "tubes"], answer: 0, page: "١٦٤",
      explain: "الكتاب (ص ١٦٤) تدريب (1): (Leafy) = (Verdant) أي كثير الأوراق الخضراء." });
  q({ q: "In Lesson 3, the word \"shrink\" means …………………… .",
      options: ["decrease", "encourage", "filled", "worried"], answer: 0, page: "١٦٤",
      explain: "الكتاب (ص ١٦٤) تدريب (1): (Shrink) = (Decrease)." });
  q({ q: "In Lesson 3, the word \"spur\" means …………………… .",
      options: ["encourage", "decrease", "tubes", "verdant"], answer: 0, page: "١٦٤",
      explain: "الكتاب (ص ١٦٤) تدريب (1): (Spur) = (Encourage)." });
  q({ q: "In Lesson 3, the word \"saturated\" means …………………… .",
      options: ["filled", "verdant", "worried", "decrease"], answer: 0, page: "١٦٤",
      explain: "الكتاب (ص ١٦٤) تدريب (1): (Saturated) = (Filled)." });
  q({ q: "My mother always gets a bit …………………… if we don't arrive on time.",
      options: ["anxious", "leafy", "saturated", "shrink"], answer: 0, page: "١٦٥",
      explain: "الكتاب (ص ١٦٥) تدريب (2): الصواب (anxious) بمعنى قلقة." });
  q({ q: "Make sure you eat plenty of dark green, …………………… vegetables.",
      options: ["leafy", "anxious", "saturated", "vessels"], answer: 0, page: "١٦٥",
      explain: "الكتاب (ص ١٦٥) تدريب (2): الصواب (leafy)." });
  q({ q: "Your sweater will …………………… if you wash it at too high temperature.",
      options: ["shrink", "spur", "saturate", "circulate"], answer: 0, page: "١٦٥",
      explain: "الكتاب (ص ١٦٥) تدريب (2): الصواب (shrink)." });
  q({ q: "Rising consumer sales …………………… the economy to grow faster.",
      options: ["spur", "shrink", "saturate", "circulate"], answer: 0, page: "١٦٥",
      explain: "الكتاب (ص ١٦٥) تدريب (2): الصواب (spur) بمعنى تحفز." });
  q({ q: "The airwaves are …………………… with advertising.",
      options: ["saturated", "anxious", "leafy", "shrinking"], answer: 0, page: "١٦٥",
      explain: "الكتاب (ص ١٦٥) تدريب (2): الصواب (saturated) بمعنى مشبعة." });

  /* ---- القراءة: كيف تحافظ على صحة دماغك (ص ١٦٦–١٦٨) ---- */
  q({ q: "According to the text, many people do not start thinking about their brain health until they …………………… .",
      options: ["notice some cognitive changes and memory loss in their 60s or 70s", "reach the age of twenty and finish their university study", "suffer from a serious heart problem that needs an operation", "start their work and feel tired after a long day at the office"], answer: 0, page: "١٦٦",
      explain: "الكتاب (ص ١٦٦): «Many people do not start thinking about their brain health until they notice some cognitive changes and memory loss in their 60s or 70s»." });
  q({ q: "The paragraph about the heart advises the reader to …………………… .",
      options: ["keep blood moving easily through the heart and blood vessels", "stop doing any exercise that makes the heart beat faster", "eat more saturated fat to give the heart more energy", "sleep more than twelve hours every night and every day"], answer: 0, page: "١٦٧",
      explain: "الكتاب (ص ١٦٧): «Stay on top of your heart health. You want to keep blood moving easily through your heart and blood vessels»." });
  q({ q: "Which of the following increases the risk of impeding blood flow to the brain?",
      options: ["high blood pressure, high cholesterol, smoking, and diabetes", "sleeping for seven to nine hours every night regularly", "walking for thirty minutes a day and swimming weekly", "eating leafy green vegetables and whole grains daily"], answer: 0, page: "١٦٧",
      explain: "الكتاب (ص ١٦٧): «High blood pressure, high cholesterol levels, smoking, and diabetes all increase the risk of impeding blood flow to the brain»." });
  q({ q: "According to the text, sleep is important because it …………………… .",
      options: ["resets the brain, allows it to heal, and restores mental health", "makes the brain work faster during the night hours only", "increases the size of the heart and the blood vessels", "reduces the need for exercise during the whole week"], answer: 0, page: "١٦٧",
      explain: "الكتاب (ص ١٦٧): «Sleep is the most important thing you can do to reset the brain, allow it to heal, and to restore mental health»." });
  q({ q: "Exercise can increase the size of the hippocampus, which is the part of the brain responsible for …………………… .",
      options: ["memory", "vision", "hearing", "balance"], answer: 0, page: "١٦٧",
      explain: "الكتاب (ص ١٦٧): «it can increase the size of the hippocampus, the part of the brain responsible for memory»." });
  q({ q: "When you use your legs in weight-bearing exercise, the brain …………………… .",
      options: ["receives signals that spur it to make healthy new cells", "stops making new cells until the exercise is finished", "loses some of the cells that were made in the past", "sends signals to the muscles to stop the exercise"], answer: 0, page: "١٦٧",
      explain: "الكتاب (ص ١٦٧): «when you use your legs in weight-bearing exercise, the brain receives signals that spur it to make healthy new cells»." });
  q({ q: "According to the comprehension questions, …………………… food can help keep your brain healthy.",
      options: ["Leafy", "Fatty", "Fast", "Sweet"], answer: 0, page: "١٦٩",
      explain: "الكتاب (ص ١٦٩) تدريب (5): الإجابة (B) Leafy." });
  q({ q: "According to the comprehension questions, a person should sleep …………………… hours a day.",
      options: ["eight", "eighteen", "ninety", "six"], answer: 0, page: "١٦٩",
      explain: "الكتاب (ص ١٦٩) تدريب (5): الإجابة (A) eight، وفي النص (ص ١٦٧): «shut it off for 7-9 hours a night»." });

  /* ---- تعبيرات الدماغ (ص ١٦٩–١٧٠) ---- */
  q({ q: "The idiom \"rack your brain\" means …………………… .",
      options: ["try hard to remember something or to solve a problem or a puzzle", "eat food that helps the brain work better during the day", "get information or ideas from another person near you", "keep someone in your thoughts all the time during the day"], answer: 0, page: "١٦٩",
      explain: "الكتاب (ص ١٦٩): «rack your brain: Try hard to remember something or to solve a problem or a puzzle»." });
  q({ q: "The idiom \"brain food\" means …………………… .",
      options: ["food that tends to help the functioning of the brain", "food that makes a person feel sleepy after the meal", "a person who is stupid or confused in his thinking", "an idea that you take from someone else's experience"], answer: 0, page: "١٦٩",
      explain: "الكتاب (ص ١٦٩): «Brain food: food that tends to help the functioning of the brain»." });
  q({ q: "The idiom \"bird brain\" describes …………………… .",
      options: ["someone who is stupid or confused", "food that helps the brain work", "a person who remembers everything", "an idea taken from another person"], answer: 0, page: "١٦٩",
      explain: "الكتاب (ص ١٦٩): «bird brain: Someone who is stupid or confused»." });
  q({ q: "The idiom \"to pick someone's brain\" means …………………… .",
      options: ["get information or ideas from someone", "solve a puzzle by thinking for a long time", "keep someone in your thoughts all the time", "say that someone is stupid or confused"], answer: 0, page: "١٦٩",
      explain: "الكتاب (ص ١٦٩): «To pick someone brain: Get information or ideas from someone»." });
  q({ q: "The idiom \"on one's brain\" means …………………… .",
      options: ["in one's thoughts", "in one's hands", "on one's desk", "at one's school"], answer: 0, page: "١٦٩",
      explain: "الكتاب (ص ١٦٩): «on one's brain: In one's thoughts»." });
  q({ q: "The strange history of this town has been …………………… ever since high school.",
      options: ["on my brain", "brain food", "a bird brain", "racked"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠) تدريب (7): الصواب (on my brain) بمعنى في تفكيري دائمًا." });
  q({ q: "He …………………… all weekend trying to think of a solution to the problem.",
      options: ["racked his brain", "picked a brain", "was brain food", "was a bird brain"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠) تدريب (7): الصواب (racked his brain)." });
  q({ q: "You're …………………… ! I can't believe you got stranded on the highway because you didn't put enough gas in your car!",
      options: ["a bird brain", "on my brain", "brain food", "racking your brain"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠) تدريب (7): الصواب (a bird brain) بمعنى غبي أو مشوش التفكير." });
  q({ q: "The study assured that the only real …………………… are fruits, vegetables, nuts, and oily fish.",
      options: ["brain food", "bird brains", "racked brains", "picked brains"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠) تدريب (7): الصواب (brain food)." });

  /* ---- أدوات الكمية (ص ١٧٠–١٧١) ---- */
  q({ q: "The quantifier \"much\" is used with …………………… .",
      options: ["uncountable nouns", "countable plural nouns", "countable singular nouns", "the names of the people only"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠): «Much damage has been caused by this kind of hunting» أي مع غير القابل للعد." });
  q({ q: "The quantifier \"many\" is used with …………………… .",
      options: ["countable plural nouns", "uncountable nouns only", "countable singular nouns", "the names of the countries"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠): «Many people hunt wild animals for sport» أي مع جمع قابل للعد." });
  q({ q: "\"There is …………………… water left in this bottle.\"",
      options: ["a little", "a few", "many", "how many"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠): «There is a little water left in this bottle» لأن water غير قابلة للعد." });
  q({ q: "\"We managed to see …………………… tigers in the distance.\"",
      options: ["a few", "a little", "much", "how much"], answer: 0, page: "١٧٠",
      explain: "الكتاب (ص ١٧٠): «We managed to see a few tigers in the distance» لأن tigers جمع قابل للعد." });
  q({ q: "There is …………………… cheese in the fridge. I will make you a sandwich.",
      options: ["a little", "a few", "many", "how many"], answer: 0, page: "١٧١",
      explain: "الكتاب (ص ١٧١) تدريب الكميات: الصواب (a little) لأن cheese غير قابلة للعد." });
  q({ q: "He gave the police …………………… of information about the accident.",
      options: ["a lot", "a few", "many", "how many"], answer: 0, page: "١٧١",
      explain: "الكتاب (ص ١٧١): الصواب (a lot of) لأن information غير قابلة للعد." });

  /* ---- الترقيم: النقطتان (ص ١٧٦) ---- */
  q({ q: "The colon (:) is used to …………………… .",
      options: ["introduce an explanation or elaboration of a previous statement", "end a question that asks about a certain piece of information", "join two words that have the same meaning in the sentence", "show that a letter has been left out of a written word"], answer: 0, page: "١٧٦",
      explain: "الكتاب (ص ١٧٦): «The colon (:) is a punctuation mark that can be used to introduce an explanation or elaboration of a previous statement»." });

  /* ---- مقالي الدرس الثالث ---- */
  e({ q: "Mention four things a person can do to keep the brain healthy, as the text of Lesson 3 advises.", page: "١٦٧",
      model: "Keep the heart healthy so that blood moves easily through the heart and blood vessels; sleep 7-9 hours a night to reset the brain, let it heal and restore mental health; stay active and exercise, for example walking 30 minutes a day or swimming, which boosts blood flow to the brain and can increase the size of the hippocampus; and eat nutritious food, a diet rich in omega-3 fatty acids, low in saturated fat and full of the nutrients in leafy green vegetables and whole grains.",
      rubric: [ { point: "صحة القلب وسلامة تدفق الدم إلى الدماغ", mark: 1.5 },
                { point: "النوم من ٧ إلى ٩ ساعات", mark: 1 },
                { point: "الحركة والرياضة وأثرها على الحصين", mark: 1.5 },
                { point: "الغذاء الغني بأوميجا ٣ والخضروات الورقية", mark: 1 } ] });
  e({ q: "Explain the meaning of two idioms about the brain and use each one in a sentence of your own.", page: "١٦٩",
      model: "«rack your brain» means to try hard to remember something or to solve a problem: «He racked his brain all weekend trying to think of a solution.» «brain food» means food that helps the functioning of the brain: «The study assured that the only real brain food are fruits, vegetables, nuts, and oily fish.»",
      rubric: [ { point: "شرح معنى تعبيرين من الكتاب", mark: 2.5 },
                { point: "استخدام كل تعبير في جملة صحيحة", mark: 2.5 } ] });
  e({ q: "Write a diary conclusion about a memorable event, following the outline in the lesson: who was there, where it took place, how you felt, and what you learned.", page: "١٧٥",
      model: "Accepted answer: a diary conclusion about a memorable event that names the people who were there and the place where it took place, describes the writer's feelings, and states what he learned or took away from the event, in a personal tone and in connected sentences.",
      rubric: [ { point: "ذكر من كان موجودًا والمكان", mark: 1.5 },
                { point: "وصف المشاعر والانفعالات", mark: 2 },
                { point: "ذكر ما تعلمه أو استفاد منه", mark: 1.5 } ] });
  /* ---- اللغة الوظيفية: افتتاح المحادثة والأسئلة (ص ١٧٢–١٧٣) ---- */
  q({ q: "Which of the following is mentioned in the lesson as a way to open a conversation?",
      options: ["paying a compliment", "correcting the other person's grammar", "changing the subject of the talk", "ending the talk politely"], answer: 0, page: "١٧٢",
      explain: "الكتاب (ص ١٧٢): «go-to conversation starters … Pay a compliment» مع غيرها من الطرق المذكورة." });
  q({ q: "Which of the following is NOT mentioned in the lesson as a conversation starter?",
      options: ["correcting the other person's mistakes in the talk", "commenting on something pleasant in the place", "introducing yourself to the other person politely", "asking about the weather of the day"], answer: 0, page: "١٧٢",
      explain: "الكتاب (ص ١٧٢) يذكر: Ask for information، Pay a compliment، Comment on something pleasant، Introduce yourself، Offer help، Mention a shared experience، Ask an opinion، Show genuine interest، Ask about them، Comment on the weather — وليس تصحيح أخطاء المتكلم." });
  q({ q: "In the dialogue between the doctor and the patient, the doctor opens the conversation with …………………… .",
      options: ["Hello! What can I do for you?", "Come and sit here, please.", "Open your mouth and say ah.", "For how long are you not well?"], answer: 0, page: "١٧٢",
      explain: "الكتاب (ص ١٧٢): أول ما يقوله الطبيب: «Hello! What can I do for you?» وهو من عبارات افتتاح المحادثة." });
  q({ q: "In the dialogue, the patient asks for advice by saying …………………… .",
      options: ["Can you give me some suggestions on how to stay healthy?", "Well, first of all you need to eat the right foods.", "Is it ok to drink alcohol every day, doctor?", "Okay, thank you very much for your time, doctor."], answer: 0, page: "١٧٣",
      explain: "الكتاب (ص ١٧٣) تدريب (10): أول جملة للPatient هي «Can you give me some suggestions on how to stay healthy?»." });
  q({ q: "The doctor begins his advice to the patient with …………………… .",
      options: ["Well, first of all", "Okay, thank you", "Is it ok", "What else"], answer: 0, page: "١٧٣",
      explain: "الكتاب (ص ١٧٣): «Well, first of all, you need to make sure that you eat the right foods»." });
  q({ q: "The patient asks about the foods he must avoid by saying …………………… .",
      options: ["What should I avoid?", "Can you give me some suggestions?", "Is it ok to smoke?", "What else is important?"], answer: 0, page: "١٧٣",
      explain: "الكتاب (ص ١٧٣): سؤال المريض «What should I avoid?» يجيبه الطبيب عن الأطعمة الدهنية والسكر والكافيين." });
  q({ q: "The patient asks about exercise and smoking by saying …………………… .",
      options: ["What else is important to stay healthy?", "What should I avoid in my food?", "Is it ok to drink alcohol?", "Can you give me some suggestions?"], answer: 0, page: "١٧٣",
      explain: "الكتاب (ص ١٧٣): «What else is important to stay healthy?» ويجيب الطبيب عن الرياضة والتدخين." });
  q({ q: "The patient asks about alcohol by saying …………………… .",
      options: ["Is it ok to drink alcohol?", "What should I avoid?", "What else is important?", "Well, first of all?"], answer: 0, page: "١٧٣",
      explain: "الكتاب (ص ١٧٣): «Is it ok to drink alcohol?» ويجيب الطبيب: «Actually, alcohol is forbidden in Islam and it is bad for your liver»." });
  q({ q: "The patient ends the dialogue with …………………… .",
      options: ["Okay, thank you.", "What should I avoid?", "Can you give me some suggestions?", "Well, first of all."], answer: 0, page: "١٧٣",
      explain: "الكتاب (ص ١٧٣): آخر جملة في الحوار «Okay, thank you»." });
  q({ q: "The phrase \"Actually\" is used in the doctor's answer about alcohol to …………………… .",
      options: ["correct a wrong assumption in the patient's question", "ask the patient a new question about his food", "end the conversation with the patient politely", "repeat the same advice that was given before"], answer: 0, page: "١٧٣",
      explain: "الكتاب (ص ١٧٣): «Actually, alcohol is forbidden in Islam and it is bad for your liver» — جاءت لتصحيح ما يفهمه السائل من أن المسألة جائزة." });

  e({ q: "Write a short opening of a conversation between a doctor and a patient, using three of the conversation starters mentioned in the lesson.", page: "١٧٢",
      model: "Accepted answer: a short dialogue that begins with a greeting and one of the starters from the lesson, for example: «Patient: Good morning, doctor. Doctor: Hello! What can I do for you? Patient: I don't feel well. Doctor: For how long have you not been feeling well?», and includes at least three starters such as asking for information, offering help, and asking about the person.",
      rubric: [ { point: "افتتاح الحوار بثلاث عبارات من عبارات الكتاب", mark: 3 },
                { point: "مناسبة العبارات لموقف الطبيب والمريض", mark: 1 },
                { point: "سلامة اللغة وترابط الحوار", mark: 1 } ] });
})();
