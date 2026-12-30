/* توسعة بنك english — دفعة من questions-corrected.csv (2026-12-30).
   زيادة فقط: مفيش صف قديم اتعدّل. */
(function () {
  var Q = window.QUIZZES || {};
  var t = Q["english"];
  if (!t || !t.questions) return;
  var add = [
  {
    "q": "During the …………… , the doctor was focused on the patient's heart movement.",
    "options": [
      "surgeon",
      "program",
      "dentist",
      "surgery"
    ],
    "answer": 3,
    "page": "ص 5",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "They have lived in this amazing village …………… 2012.",
    "options": [
      "for",
      "since",
      "at",
      "or"
    ],
    "answer": 1,
    "page": "ص 5",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "…………… say that teenagers should limit entertainment screen time to two hours a day.",
    "options": [
      "Children",
      "Experts",
      "Students",
      "Babies"
    ],
    "answer": 1,
    "page": "ص 5",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "…………… means a strong desire to achieve something big.",
    "options": [
      "Distraction",
      "Balance",
      "Ambition",
      "Symbol"
    ],
    "answer": 2,
    "page": "ص 5",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You feel …………… when you are unsure or puzzled.",
    "options": [
      "customized",
      "confused",
      "connected",
      "stressed"
    ],
    "answer": 1,
    "page": "ص 5",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The museum …………… by many tourists.",
    "options": [
      "has visited",
      "has been visited",
      "have visited",
      "visited"
    ],
    "answer": 1,
    "page": "ص 5",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If he …………… his limits, he wouldn't have got injured.",
    "options": [
      "knew",
      "had known",
      "knows",
      "has known 5"
    ],
    "answer": 1,
    "page": "ص 5",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My homework …………… yet.",
    "options": [
      "hasn't corrected",
      "had corrected",
      "corrected",
      "hasn't been corrected"
    ],
    "answer": 3,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If they had scored one more goal, they …………… the match.",
    "options": [
      "would lose",
      "wouldn't have lost",
      "will lose",
      "has lose"
    ],
    "answer": 1,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "…………… is related to what is right or wrong in behavior.",
    "options": [
      "Various",
      "Moral",
      "Critical",
      "Boring"
    ],
    "answer": 1,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My …………… is who I am inside beyond my look.",
    "options": [
      "shape",
      "identity",
      "appearance",
      "curiosity"
    ],
    "answer": 1,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The new school …………… next year.",
    "options": [
      "build",
      "is built",
      "will build",
      "will be built"
    ],
    "answer": 3,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The …………… of the story was \"We should learn from the others' mistakes\".",
    "options": [
      "conflict",
      "opinion",
      "empathy",
      "moral"
    ],
    "answer": 3,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "She wants to be a …………… , so she can make cool clothes and toys.",
    "options": [
      "writer",
      "designer",
      "singer",
      "player"
    ],
    "answer": 1,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What would you …………… if you had been a pilot?",
    "options": [
      "do",
      "has done",
      "have done",
      "will do"
    ],
    "answer": 2,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The new robot will …………… human workers in some factories.",
    "options": [
      "expect",
      "put",
      "allow",
      "replace"
    ],
    "answer": 3,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You …………… wear a seatbelt when you drive.",
    "options": [
      "can",
      "must",
      "shouldn't",
      "can't"
    ],
    "answer": 1,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If I ............... hard, I'd have passed the exam.",
    "options": [
      "have studied",
      "has studied",
      "had studied",
      "will study"
    ],
    "answer": 2,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Remas can ............... music and write poetry.",
    "options": [
      "doing",
      "feels",
      "imagined",
      "compose"
    ],
    "answer": 3,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Something that takes your attention away is called a ............... .",
    "options": [
      "focus",
      "help",
      "distraction",
      "project"
    ],
    "answer": 2,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Sama's ............... helps her overcome different situations.",
    "options": [
      "Weakness",
      "curious",
      "strength",
      "popular"
    ],
    "answer": 2,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My teacher gave me a difficult ............... to finish today.",
    "options": [
      "game",
      "task",
      "song",
      "meal"
    ],
    "answer": 1,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Adel wouldn't have crashed if he ............... carefully.",
    "options": [
      "drivers",
      "drove",
      "had driven",
      "will drive"
    ],
    "answer": 2,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Everyone is responsible ............... keeping the classroom clean.",
    "options": [
      "in",
      "with",
      "for",
      "on 6"
    ],
    "answer": 2,
    "page": "ص 6",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Students who show great ............... can overcome difficult challenges.",
    "options": [
      "dishonesty",
      "determination",
      "greed",
      "irresponsibility"
    ],
    "answer": 1,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The message ............... to everyone next week.",
    "options": [
      "will send",
      "will be sent",
      "has sent",
      "sent"
    ],
    "answer": 1,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "It's a bad habit to ............... your time.",
    "options": [
      "use",
      "make",
      "save",
      "waste"
    ],
    "answer": 3,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "............... means outside, in the open air.",
    "options": [
      "Indoors",
      "Online",
      "Outdoors",
      "At home"
    ],
    "answer": 2,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "A journalist needs to be .......................... to look for new news.",
    "options": [
      "indifferent",
      "kind",
      "curious",
      "lazy"
    ],
    "answer": 2,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Robots can't truly understand ........................... .",
    "options": [
      "orders",
      "emotions",
      "technology",
      "music"
    ],
    "answer": 1,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "She has four , two brothers and two sisters.",
    "options": [
      "bonds",
      "siblings",
      "uncles",
      "aunts"
    ],
    "answer": 1,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My friend English for 20 years.",
    "options": [
      "have spoken",
      "speaks",
      "is speaking",
      "has spoken"
    ],
    "answer": 3,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "I advised him to avoid with his classmates.",
    "options": [
      "conflicts",
      "agreements",
      "studying",
      "responding"
    ],
    "answer": 0,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Students come to school on time.",
    "options": [
      "shouldn't",
      "mustn't",
      "must",
      "oughtn't"
    ],
    "answer": 2,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If I ............... more time, I would have finished the project earlier.",
    "options": [
      "have",
      "will have",
      "had had",
      "would have"
    ],
    "answer": 2,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The best ............... to grow fresh tomatoes is using natural fertilizers.",
    "options": [
      "leader",
      "method",
      "material",
      "lettuce 7"
    ],
    "answer": 1,
    "page": "ص 7",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "............ hesitate. Trust your abilities.",
    "options": [
      "Aren't",
      "Isn't",
      "Don't",
      "Doesn't"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If he had driven carefully, he ............ the accident.",
    "options": [
      "had avoided",
      "would have avoided",
      "would avoid",
      "will avoid"
    ],
    "answer": 1,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "A person who knows a lot about something is a/an ............ .",
    "options": [
      "enemy",
      "sailor",
      "pilot",
      "expert"
    ],
    "answer": 3,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My background is simple: I come from a family that ............... hard work and kindness.",
    "options": [
      "refuses",
      "dislikes",
      "hates",
      "values"
    ],
    "answer": 3,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Being honest with others and with yourself helps people ............... you.",
    "options": [
      "confuse",
      "doubts",
      "trust",
      "disagree"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The Grand Egyptian Museum ............... by millions of tourists since last year.",
    "options": [
      "visited",
      "will be visited",
      "has been visited",
      "has visited"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The little boy was .................... to know how the toy works.",
    "options": [
      "stressed",
      "curious",
      "confident",
      "sad"
    ],
    "answer": 1,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My father's car .................... by the mechanic tomorrow.",
    "options": [
      "will repair",
      "is repairing",
      "will be repaired",
      "repairs"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Honesty has a great ............... in our lives.",
    "options": [
      "noise",
      "color",
      "weather",
      "value"
    ],
    "answer": 3,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Never ............... smoking. It's harmful.",
    "options": [
      "tries",
      "try",
      "trying",
      "tried"
    ],
    "answer": 1,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You ............... follow the safety rules. It is an obligation.",
    "options": [
      "mustn't",
      "should",
      "must",
      "can"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If we had gone to the museum, we ............... the new exhibition.",
    "options": [
      "would see",
      "saw",
      "would have seen",
      "see 8"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Eating ............... much candy can lead to problems with your teeth.",
    "options": [
      "in",
      "too",
      "at",
      "on"
    ],
    "answer": 1,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You ............... turn off your phone during exams.",
    "options": [
      "shouldn't",
      "can",
      "must",
      "mustn't"
    ],
    "answer": 2,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "............... means who a person is.",
    "options": [
      "Confidence",
      "Strength",
      "Identity",
      "Challenge"
    ],
    "answer": 2,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "A new bridge will ............... in our city next year.",
    "options": [
      "build",
      "be built",
      "built",
      "building"
    ],
    "answer": 1,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Never wastes your time. …………………………",
    "options": [
      "waste"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Laila told me, \"I can help you with your project.\" …………………………",
    "options": [
      "said to"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "But it was cold, we swam in the sea. …………………………",
    "options": [
      "Although"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My father will sold the house next month. …………………………",
    "options": [
      "sell"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The message will send to every one next week. …………………………",
    "options": [
      "will be sent"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Ziad told Islam that he had played handball yesterday. …………………………",
    "options": [
      "the day before / the previous day"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "It was raining, although we went outside. …………………………",
    "options": [
      "but"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Asmaa always tell the truth. …………………………",
    "options": [
      "tells"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We has gone to the market. …………………………",
    "options": [
      "have"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Ahmed will traveled to London next week. …………………………",
    "options": [
      "travel"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Students mustn't come to school on time. …………………………",
    "options": [
      "must"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "She said that she love reading stories. …………………………",
    "options": [
      "loved"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "My father works in this factory since we moved to Cairo. …………………………",
    "options": [
      "has worked"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Mona wouldn't have hurt her leg if she is more careful. …………………………",
    "options": [
      "had been"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "All the students mustn't follow the school rules. …………………………",
    "options": [
      "must"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Our teacher said he doesn't explain that lesson in the following session. ………………………… 9",
    "options": [
      "wouldn't"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "She has lived in Damietta since ten years. …………………………",
    "options": [
      "for"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Ali got up early, although he missed the bus. …………………………",
    "options": [
      "but"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If they had revised for the exam, so they wouldn’t fail. …………………………",
    "options": [
      "wouldn't have failed"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The baker said that he love his job. …………………………",
    "options": [
      "loved"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We live in the city since 2010. …………………………",
    "options": [
      "have lived"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Driverless cars will use everywhere. …………………………",
    "options": [
      "be used"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Ayman said Rodayna that she could go shopping. …………………………",
    "options": [
      "told"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You should make noise in the library. It's against the rules. …………………………",
    "options": [
      "mustn't"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "She has lived in Cairo since ten years. …………………………",
    "options": [
      "for"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If he listened to his parents' advice, he would have been safe. …………………………",
    "options": [
      "had listened"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The lesson will explain clearly by the teacher. …………………………",
    "options": [
      "will be explained"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Students mustn't to cheat on the exams. …………………………",
    "options": [
      "mustn't"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We live in this city since 2023. …………………………",
    "options": [
      "have lived"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You must make noise in the library. …………………………",
    "options": [
      "mustn't"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Don't being afraid of cats; they are cute. …………………………",
    "options": [
      "be"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You mustn't try harder to achieve your goals. …………………………",
    "options": [
      "must / should"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If we had left earlier, we would catch the bus. …………………………",
    "options": [
      "have caught"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The window has broken. …………………………",
    "options": [
      "been broken"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Malak told me that she can help me with my project. …………………………",
    "options": [
      "could"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We live in this city since 2017. …………………………",
    "options": [
      "have lived"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If Ahmed study more, he would have passed the exam. …………………………",
    "options": [
      "had studied"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The exam papers will check by the teacher. …………………………",
    "options": [
      "be checked"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Fatma told Reem helped her understand the lessons. …………………………",
    "options": [
      "to help"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If I had brought a map, I not get lost. …………………………",
    "options": [
      "wouldn't have got"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Mona said that she is studying science then. …………………………",
    "options": [
      "was"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Driverless cars will be use everywhere. …………………………",
    "options": [
      "used"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "But he was tired, he finished his homework. …………………………",
    "options": [
      "Although"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Nada said she will help her brother. …………………………",
    "options": [
      "Would help"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "not open the window. …………………………",
    "options": [
      "Don't open"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We Study English for 10 years. ………………………… 10",
    "options": [
      "have studied"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You shouldn’t study hard. …………………………",
    "options": [
      "should"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "She told to me, \"I will visit Luxor and Aswan\". …………………………",
    "options": [
      "said to"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The homework will correct tomorrow. …………………………",
    "options": [
      "will be corrected"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "He has lived in Luxor for 2021. …………………………",
    "options": [
      "since"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "They lived in Cairo for 10 years. …………………………",
    "options": [
      "have lived"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We will used robots in the future. …………………………",
    "options": [
      "use"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You should to study hard. …………………………",
    "options": [
      "study"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If I have more time, I would have finished the project earlier. …………………………",
    "options": [
      "had had"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We study English since 2016. …………………………",
    "options": [
      "have studied"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If he play the match, he would have scored a goal. …………………………",
    "options": [
      "had played"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Not make noise in the library. …………………………",
    "options": [
      "Don't make"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Sara told me that her father will buy her a smartphone the following day. …………………………",
    "options": [
      "would"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "I not see that movie yet. …………………………",
    "options": [
      "haven't seen"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Mona said that she be talking to Marwa. …………………………",
    "options": [
      "was talking"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We live in the city since 1917. …………………………",
    "options": [
      "have lived"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Omar said that him was happy to help. …………………………",
    "options": [
      "he"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The exam paper will check by the teacher. …………………………",
    "options": [
      "be checked"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Many films about artificial intelligence have produce. …………………………",
    "options": [
      "been produced"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If he had come earlier, he catch the train. …………………………",
    "options": [
      "would have caught"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Sara said that she will visit her grandmother the next day. …………………………",
    "options": [
      "would"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You must cross the road, when light is red. …………………………",
    "options": [
      "mustn't"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "If they play well, they wouldn’t have lost the match. …………………………",
    "options": [
      "had played"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "You should eating healthy food. …………………………",
    "options": [
      "eat"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Always laugh at your friends. …………………………",
    "options": [
      "Never / Don't"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Ali told me that he can help me. ………………………… 11",
    "options": [
      "could"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What do games teach students?",
    "options": [
      "Games teach students to co-operate (team spirit) and to accept losses."
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why are games important?",
    "options": [
      "Because they provide healthy exercise in the open fresh air, teach co-operation and accepting losses, and help students relax and forget their problems during school work."
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The best title for the passage is \"……………\"",
    "options": [
      "Exercise is not important",
      "Exercise and fitness",
      "The importance of games",
      "Teachers and teaching"
    ],
    "answer": 2,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined pronoun \"They\" refers to …………… .",
    "options": [
      "schools",
      "students",
      "games",
      "reasons"
    ],
    "answer": 2,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Games provide healthy exercise out in the open fresh …………… .",
    "options": [
      "place",
      "space",
      "air",
      "water"
    ],
    "answer": 2,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Where was Sir Magdi Yacoub born?",
    "options": [
      "He was born in Belbeis, Egypt."
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why did he move to England?",
    "options": [
      "To continue his studies."
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Sir Magdi Yacoub was inspired by his …………… .",
    "options": [
      "mother",
      "uncle",
      "father",
      "teacher"
    ],
    "answer": 2,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Sir Magdi Yacoub believes that …………… is the most important thing in life.",
    "options": [
      "feeding people",
      "giving money to people",
      "doing sports",
      "helping people"
    ],
    "answer": 3,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined pronoun \"He\" refers to …………… .",
    "options": [
      "Magdi’s father",
      "Magdi Yacoub",
      "Belbeis",
      "medicine 12"
    ],
    "answer": 1,
    "page": "ص 12",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What is the main role of bees?",
    "options": [
      "Producing honey (which is a healthy food and medicine)."
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What can we do to help bees?",
    "options": [
      "We can plant bee-friendly flowers, avoid using pesticides, support local beekeepers, and learn more about bees and share our knowledge with others."
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The decrease of is a serious threat to our food security.",
    "options": [
      "bees",
      "sweet",
      "juice",
      "junk food"
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "We can learn more about bees and our knowledge with others.",
    "options": [
      "hide",
      "send",
      "share",
      "prevent"
    ],
    "answer": 2,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined pronoun them refers to .",
    "options": [
      "beekeepers",
      "flowers",
      "bees",
      "knowledge"
    ],
    "answer": 2,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "How do doctors benefit from computers in their work?",
    "options": [
      "They depend on them to examine patients and analyze their blood samples."
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What are the main reasons that make computers important?",
    "options": [
      "They are flexible, accurate, and can store lots of information in their memory."
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Computers will be able to …………… planes, so we won't need pilots.",
    "options": [
      "invent",
      "make",
      "fly",
      "drive"
    ],
    "answer": 2,
    "page": "ص 13",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why is communication important in the family?",
    "options": [
      "Because it builds strong relationships, helps solve problems, helps family members understand one another better, and makes everyone feel loved and respected."
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What can families do to improve their communication?",
    "options": [
      "They should eat together, share their feelings, and listen carefully to one another."
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Good communication helps family members to .",
    "options": [
      "argue more",
      "understand each other better",
      "ignore others",
      "spend less time"
    ],
    "answer": 1,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "When a family communicates well, it becomes .",
    "options": [
      "weaker",
      "sadder",
      "stronger and happier",
      "quieter"
    ],
    "answer": 2,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined pronoun \"their\" refers to (phones – people – parents – children).",
    "options": [
      "people"
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why do visitors come to see the Nile?",
    "options": [
      "Because it is a famous part of history."
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What crops do farmers grow?",
    "options": [
      "Wheat, rice, and vegetables."
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Without the Nile, life in Egypt would be much ............... .",
    "options": [
      "perfect",
      "easier",
      "harder",
      "nice"
    ],
    "answer": 2,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The Nile helps produce ............... through dams.",
    "options": [
      "wind",
      "electricity",
      "water",
      "electronic"
    ],
    "answer": 1,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined pronoun \"it\" refers to …………… .",
    "options": [
      "Egypt",
      "the Nile",
      "history",
      "the world"
    ],
    "answer": 1,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What attracts tourists in Egypt?",
    "options": [
      "Its fine weather and its beautiful ancient monuments."
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What is the most popular monument in the world?",
    "options": [
      "The Great Pyramid in Giza."
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The Egyptians are ............... people.",
    "options": [
      "Lazy",
      "friendly",
      "strange",
      "negative"
    ],
    "answer": 1,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Egypt has a population of ............... one hundred million.",
    "options": [
      "more",
      "less",
      "under",
      "about"
    ],
    "answer": 3,
    "page": "ص 14",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What is one advantage of using AI in classrooms?",
    "options": [
      "It helps teachers customize lessons for individual students (or: it provides personalized support / supports students' confidence / reduces stress)."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why do some parents worry about using technology in education?",
    "options": [
      "Because they worry that technology might replace human connection in education."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "AI helps teachers to ............... students' needs.",
    "options": [
      "ignore",
      "understand",
      "forget",
      "confuse"
    ],
    "answer": 1,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Some parents feel ............... about technology in schools.",
    "options": [
      "happy",
      "worried",
      "relaxed",
      "proud"
    ],
    "answer": 1,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What did Dr. Magdi study?",
    "options": [
      "He studied medicine (and learned everything about the heart)."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What does Dr. Magdi's story show?",
    "options": [
      "It shows that sometimes our goal comes from a question or a problem we want to solve."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "When Dr. Magdy Yacoub was young, he enjoyed reading about .",
    "options": [
      "science",
      "literature",
      "art",
      "music"
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Dr. Magdi felt when his father's sister died from heart disease.",
    "options": [
      "proud",
      "sad",
      "happy",
      "excited"
    ],
    "answer": 1,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined word “true” means .",
    "options": [
      "untrue",
      "unreal",
      "real",
      "false"
    ],
    "answer": 2,
    "page": "ص 15",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "How do notifications impact a student's ability to focus?",
    "options": [
      "Notifications cause distractions and reduce focus (turning them off helps improve focus)."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why is managing screen time considered essential for teenagers?",
    "options": [
      "Because it is essential for a healthy lifestyle, improves focus, reduces stress and distractions, and helps teens feel more in control."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Reading and ............. activities help restore balance.",
    "options": [
      "shopping",
      "outdoor",
      "online",
      "indoor"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined word increase is the antonym of ............. .",
    "options": [
      "ignore",
      "reduce",
      "misunderstand",
      "forget"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What does staying close to others need?",
    "options": [
      "Good communication and a strong connection."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What would have happened if we had stayed close to family and friends?",
    "options": [
      "Life would have been more meaningful and happier."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "When people talk openly, it is easier to ………… the bond.",
    "options": [
      "rewrite",
      "rebuild",
      "resolve",
      "drive"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined word bond means ............. .",
    "options": [
      "disconnection",
      "connection",
      "misunderstanding",
      "sadness"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What is the main idea of the text?",
    "options": [
      "Football and how it is played."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "How many players are there in each team?",
    "options": [
      "11 players."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Football is a / an ............... sport.",
    "options": [
      "bad",
      "team",
      "lonely",
      "individual"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined pronoun it means ............. .",
    "options": [
      "match",
      "referee",
      "ball",
      "coach"
    ],
    "answer": 2,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why did the two brothers have a problem last week?",
    "options": [
      "Because they had one computer at home and they both needed it to do their homework."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What's the lesson the brothers learned?",
    "options": [
      "Communication can resolve conflicts and makes their family happy."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Finally, the two brothers made a ............ to stop conflicts.",
    "options": [
      "homework",
      "task",
      "schedule",
      "project"
    ],
    "answer": 2,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined word schedule means ............. .",
    "options": [
      "computer",
      "timetable",
      "book",
      "project"
    ],
    "answer": 1,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why are exercises and games important?",
    "options": [
      "They help us grow strong and keep us fit."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why do we learn foreign languages?",
    "options": [
      "To communicate with other people and to know other people and talk."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Maths helps us to (play – eat – drink – think).",
    "options": [
      "think"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "I learn about plants in (history – maths – geography – music).",
    "options": [
      "geography"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined pronoun \"they\" refers to (sums – computers – Mathematics – exercises).",
    "options": [
      "computers"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What does success need?",
    "options": [
      "Determination, hard work, and belief."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What gives you strength to reach your targeted success?",
    "options": [
      "Belief in what you want to achieve."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": ".................... people like to achieve success.",
    "options": [
      "Few",
      "All",
      "Much",
      "Little"
    ],
    "answer": 1,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What do some robots do during group work?",
    "options": [
      "A robot might lead a game or explain a rule."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Why do students enjoy working with robots?",
    "options": [
      "Because they are fun and helpful."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Teachers use robots to help children who find learning ............... .",
    "options": [
      "easy",
      "isn't difficult",
      "difficult",
      "simple"
    ],
    "answer": 2,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Where did Sara usually spend her afternoons?",
    "options": [
      "In a small garden near her home."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What does the underlined pronoun its refer to? 18",
    "options": [
      "The River Nile."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The passage is telling us about ............... .",
    "options": [
      "Nature",
      "a beautiful garden",
      "birds",
      "a talented girl"
    ],
    "answer": 3,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Sara felt ............... of herself.",
    "options": [
      "creative",
      "proud",
      "amazed",
      "famous"
    ],
    "answer": 1,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What was the main problem the students were trying to solve?",
    "options": [
      "Their classroom was always messy."
    ],
    "answer": 0,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What does the underlined pronoun \"it\" refer to?",
    "options": [
      "The organizer (Fatima's idea)."
    ],
    "answer": 0,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The students are in grade ............... .",
    "options": [
      "seven",
      "eight",
      "nine",
      "ten"
    ],
    "answer": 1,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The underlined word \"solution\" is similar in meaning to ............... .",
    "options": [
      "problem",
      "explanation",
      "argument",
      "conflict"
    ],
    "answer": 1,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "The main idea of this passage is ............... .",
    "options": [
      "How to clean a classroom",
      "Using design thinking to organize the classroom",
      "Recycling materials",
      "Making activities"
    ],
    "answer": 1,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "What are the wood of the trees used for?",
    "options": [
      "For making beds, chairs, and cupboards."
    ],
    "answer": 0,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Where do birds often live?",
    "options": [
      "In the trees."
    ],
    "answer": 0,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "People know that the night is over when birds ............... .",
    "options": [
      "build",
      "stay",
      "grow",
      "sing"
    ],
    "answer": 3,
    "page": "ص 19",
    "source": "fs_en2026.pdf (Five Stars, Azhar governorates 2026)",
    "explain": ""
  },
  {
    "q": "Supply the missing parts: Samir has a problem with his laptop (Salesperson/Samir dialogue).",
    "options": [
      "I have a problem with my laptop."
    ],
    "answer": 0,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Someone asks you the way to the bank.",
    "options": [
      "Go along this road and then turn left. / …"
    ],
    "answer": 0,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Your friend asks you what you do at the weekend.",
    "options": [
      "I play football. / …"
    ],
    "answer": 0,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I always ...... my friends to play chess with me.",
    "options": [
      "encourage",
      "deliver",
      "invent",
      "do"
    ],
    "answer": 0,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Have you ...... slept in a tent?",
    "options": [
      "never",
      "ever",
      "yet",
      "usually"
    ],
    "answer": 1,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The students took turns to give a ...... . Mine was about reading.",
    "options": [
      "champion",
      "speech",
      "goal",
      "bubble"
    ],
    "answer": 1,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I'll tell you a secret, but you ...... tell anyone!",
    "options": [
      "not have to",
      "mustn't",
      "might not",
      "must"
    ],
    "answer": 1,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You can't hear any traffic here. It is very ...... .",
    "options": [
      "careful",
      "peaceful",
      "useful",
      "helpful"
    ],
    "answer": 1,
    "page": "ص 2",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What do people sell in the south of Egypt?",
    "options": [
      "They sell carpets, baskets and colourful pots."
    ],
    "answer": 0,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What do some women make in a village near Aswan?",
    "options": [
      "They make beautiful handicrafts from the leaves of trees."
    ],
    "answer": 0,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What are the handicrafts made from?",
    "options": [
      "They are made of wood and leather."
    ],
    "answer": 0,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The ...... of Egypt is famous for its beautiful handicrafts.",
    "options": [
      "east",
      "north",
      "south",
      "west"
    ],
    "answer": 2,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The handicrafts are very popular with ...... .",
    "options": [
      "tourists",
      "tour guides",
      "teachers",
      "doctors"
    ],
    "answer": 0,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Dialogue: Shop assistant / Customer buying a smart TV (Customer: 1 ..., 2 ..., 3 ... Here's the money).",
    "options": [
      "Yes, I want to buy a smart TV."
    ],
    "answer": 0,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Same dialogue: Customer reply",
    "options": [
      "How much is the bigger one?"
    ],
    "answer": 0,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You are asked about your role model.",
    "options": [
      "My role model is my father."
    ],
    "answer": 0,
    "page": "ص 3",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Your brother tells you that you will both go to the zoo.",
    "options": [
      "Great!"
    ],
    "answer": 0,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "They knew we were ...... because they heard us talking.",
    "options": [
      "awesome",
      "awake",
      "asleep",
      "sleeping"
    ],
    "answer": 1,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "To ...... is to take air into and out of your lungs.",
    "options": [
      "breathe",
      "cycle",
      "breeze",
      "breath"
    ],
    "answer": 0,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Either you or I ...... right.",
    "options": [
      "am",
      "is",
      "are",
      "be"
    ],
    "answer": 0,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "While ...... his car, Hady crashed into a tree.",
    "options": [
      "was driving",
      "drove",
      "driving",
      "was driven"
    ],
    "answer": 2,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The ...... useful thing in my room is the mobile.",
    "options": [
      "more",
      "most",
      "less",
      "fewer"
    ],
    "answer": 1,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What runs through Ismailia?",
    "options": [
      "The Suez Canal runs through it."
    ],
    "answer": 0,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Why is Ismailia a beautiful city?",
    "options": [
      "Ismailia has a lot of attractive buildings, interesting monuments and gardens."
    ],
    "answer": 0,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What are the beaches of Lake Timsah like?",
    "options": [
      "They are beautiful golden beaches."
    ],
    "answer": 0,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The underlined word since means",
    "options": [
      "so",
      "as",
      "but",
      "although"
    ],
    "answer": 1,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ismailia is ...... of Lake Timsah.",
    "options": [
      "north",
      "south",
      "east",
      "west"
    ],
    "answer": 0,
    "page": "ص 4",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Dialogue: Ayman invites Ali to the exhibition tomorrow (Ali: 1 ..., 2 ..., 3 ...).",
    "options": [
      "When does it start?"
    ],
    "answer": 0,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Same dialogue: Ali reply",
    "options": [
      "How can we go there?"
    ],
    "answer": 0,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Your brother suggested going to the park. You don't like the idea.",
    "options": [
      "I don't like this idea. Let's go somewhere else."
    ],
    "answer": 0,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You invite your friend to your birthday party.",
    "options": [
      "I invite you to my birthday party."
    ],
    "answer": 0,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Televisions are ...... expensive than kettles.",
    "options": [
      "most",
      "the most",
      "more",
      "the more"
    ],
    "answer": 2,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Gamal was ...... when he saw a snake.",
    "options": [
      "frightened",
      "fright",
      "fear",
      "frightening"
    ],
    "answer": 0,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I read an interesting ...... about the museum.",
    "options": [
      "leaf",
      "lift",
      "alive",
      "leaflet"
    ],
    "answer": 3,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Have you ever ...... Aswan in winter?",
    "options": [
      "been",
      "been to",
      "gone",
      "being"
    ],
    "answer": 1,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "My grandmother is very ......, she always knows how I feel.",
    "options": [
      "understanding",
      "embarrassed",
      "useless",
      "helpless"
    ],
    "answer": 0,
    "page": "ص 5",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What was Fatma's project about?",
    "options": [
      "She worked on a project to clean dirty water and recycle used water to help plants grow, and the project also can help stop water pollution."
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "As a child, what did Fatma love learning about?",
    "options": [
      "Science."
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Where was she born?",
    "options": [
      "In Alex."
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Fatma learned how to look after the ...... .",
    "options": [
      "culture",
      "atmosphere",
      "environment",
      "climate"
    ],
    "answer": 2,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Her project can help stop water ...... .",
    "options": [
      "pollution",
      "population",
      "solution",
      "function"
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح ضوئي مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The receptionist: Hilton Hotel, can I help you? — Ahmed: (1) ...",
    "options": [
      "Can I book a room?"
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The receptionist: Certainly, (2) ...? — Ahmed: Three nights.",
    "options": [
      "How long will you stay here?"
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The receptionist: (3) ...? — Ahmed: Single, please.",
    "options": [
      "Single or double?"
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You accept an invitation from your friend.",
    "options": [
      "I'd love, too."
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You meet a friend for the first time.",
    "options": [
      "I'm pleased to meet you."
    ],
    "answer": 0,
    "page": "ص 6",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "It is ......... to buy clothes in shops than online.",
    "options": [
      "good",
      "bad",
      "better",
      "best"
    ],
    "answer": 2,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Neither of these necklaces ......... cheap.",
    "options": [
      "is",
      "are",
      "were",
      "have"
    ],
    "answer": 0,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I have lived in the same house ......... I was born.",
    "options": [
      "for",
      "ago",
      "yet",
      "since"
    ],
    "answer": 3,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Samy ......... to help the elderly in a nearby charity.",
    "options": [
      "joined",
      "discovered",
      "volunteered",
      "achieved"
    ],
    "answer": 2,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Our school has a chess ......... every year. A lot of people want to enter.",
    "options": [
      "pandemic",
      "spectator",
      "organizer",
      "tournament"
    ],
    "answer": 3,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Do you think the bicycle can help the environment? How?",
    "options": [
      "Yes, I do."
    ],
    "answer": 0,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Who are bicycles important for?",
    "options": [
      "They are important for both young and grown-ups."
    ],
    "answer": 0,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "When were the pedals added to the bicycle?",
    "options": [
      "The pedals were added in 1839."
    ],
    "answer": 0,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The first bicycle was invented in ......... .",
    "options": [
      "1818",
      "1817",
      "1900",
      "1839"
    ],
    "answer": 1,
    "page": "ص 7",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Mai is meeting a tourist in the Egyptian Museum. — Tourist: (1) ...",
    "options": [
      "Nice to meet you, too."
    ],
    "answer": 0,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Mai: (2) ...? — Tourist: I'm from Italy.",
    "options": [
      "Where are you from?"
    ],
    "answer": 0,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Mai: Is this your first visit to Egypt? — Tourist: (3) ... I have come here three times before.",
    "options": [
      "No, it isn't."
    ],
    "answer": 0,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Someone asks you the way to the sports center.",
    "options": [
      "Go along this road, then turn left. / …"
    ],
    "answer": 0,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You need to know if your uncle has ever been to Aswan.",
    "options": [
      "Have you ever been to Aswan?"
    ],
    "answer": 0,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Friday morning is a very peaceful time. The word peaceful means ......... .",
    "options": [
      "calm and quiet",
      "boring and noisy",
      "ancient and ugly",
      "good and modern"
    ],
    "answer": 0,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Malak ......... buy more rice because she had lots already.",
    "options": [
      "had to",
      "doesn't have to",
      "didn't have to",
      "is able to"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "She has talked to her friend ......... two o'clock.",
    "options": [
      "since",
      "for",
      "when",
      "while"
    ],
    "answer": 0,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "My friend is hard of ......... . He can't hear well.",
    "options": [
      "seeing",
      "deaf",
      "hearing",
      "tasting"
    ],
    "answer": 2,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Mohammed Salah is an ......... football player to watch.",
    "options": [
      "amazed",
      "amazing",
      "boring",
      "bored"
    ],
    "answer": 1,
    "page": "ص 8",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What's the best title for the passage?",
    "options": [
      "Handicrafts in Egypt."
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Which item comes in many colours?",
    "options": [
      "Modern carpets."
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What does the underlined word They refer to?",
    "options": [
      "Beautiful wooden boxes."
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The leather industry is one of the ......... in Egypt.",
    "options": [
      "highest",
      "youngest",
      "oldest",
      "lowest"
    ],
    "answer": 2,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "How many handicrafts mentioned in the passage?",
    "options": [
      "Four",
      "Seven",
      "Ten",
      "Twelve"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Shop assistant: Hello, how can I help you? — Customer: (1) ...",
    "options": [
      "I want to buy a TV."
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Customer: (2) ...? — A shop assistant: No, sorry, neither of these TVs is smart but this one over there is smart.",
    "options": [
      "Are these TVs smart?"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Customer: (3) ...? — A shop assistant: It doesn't have a discount. It's 5000 pounds.",
    "options": [
      "Does it have a discount?"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You suggest going to the park with your friend.",
    "options": [
      "I suggest going to the park."
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Your friend has passed his music exam and got the best results.",
    "options": [
      "Congratulations!"
    ],
    "answer": 0,
    "page": "ص 9",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You can see lots of fish and sea animals in a/an ......... .",
    "options": [
      "aquarium",
      "botanical garden",
      "library",
      "sports centre"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "None of my friends ......... going to travel to Cairo.",
    "options": [
      "are",
      "am",
      "is",
      "were"
    ],
    "answer": 2,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I was ......... by the number of people who came to the party.",
    "options": [
      "amazing",
      "amazed",
      "amaze",
      "maze"
    ],
    "answer": 1,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Have you ......... been to Cairo?",
    "options": [
      "ever",
      "for",
      "since",
      "yet"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "There were more than 10,000 ......... at the Rio Olympics, but only a few of them won medals!",
    "options": [
      "staff",
      "spectators",
      "viewers",
      "competitors"
    ],
    "answer": 3,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What happened to the tourist when he went for a walk?",
    "options": [
      "He went for a walk and must have got lost."
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What did the farmer give the tourist when he found him?",
    "options": [
      "The farmer gave him water."
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What did the doctor say that the tourist should do?",
    "options": [
      "He should sleep and drink lots of water."
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The underlined word \"there\" refers to ......... .",
    "options": [
      "the desert",
      "the farm",
      "the hospital",
      "the man's home"
    ],
    "answer": 2,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What do you think the underlined word \"delighted\" means?",
    "options": [
      "very happy",
      "very sad",
      "very angry",
      "very ill"
    ],
    "answer": 0,
    "page": "ص 10",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Amr: Where did you go yesterday? — Ahmed: (1) ...",
    "options": [
      "I went to a clothes shop."
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Amr: (2) ...? — Ahmed: To buy some clothes.",
    "options": [
      "Why?"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Amr: (3) ...? — Ahmed: I bought a shirt and a jacket.",
    "options": [
      "What did you buy?"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You meet a tourist at the airport.",
    "options": [
      "Welcome to Egypt."
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You see someone smoking at the hospital.",
    "options": [
      "You mustn't smoke in a hospital."
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Trams are ......... , so they are better for the environment than any other types of transport.",
    "options": [
      "electricity",
      "electric",
      "electrician",
      "electrical"
    ],
    "answer": 1,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Televisions are ......... than kettles.",
    "options": [
      "expensive",
      "cheap",
      "expensively",
      "more expensive"
    ],
    "answer": 3,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You can choose ......... soup or salad with your meal.",
    "options": [
      "both",
      "either",
      "neither",
      "nor"
    ],
    "answer": 1,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The story was ......... . I read it twice.",
    "options": [
      "excite",
      "excited",
      "exciting",
      "bored"
    ],
    "answer": 2,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "We saw some beautiful trees in the ......... gardens.",
    "options": [
      "botanical",
      "passenger",
      "smart",
      "elderly"
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What have people used to keep food cool for thousands of years?",
    "options": [
      "Ice."
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Who invented a machine to make ice?",
    "options": [
      "An American doctor called John Gorric."
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Why do nearly all homes in the USA have a fridge in their kitchens?",
    "options": [
      "To keep their food fresh and healthy for a long time."
    ],
    "answer": 0,
    "page": "ص 11",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "By ......... , places that sold meat in the USA started to have fridges.",
    "options": [
      "1800",
      "1900",
      "1700",
      "1600"
    ],
    "answer": 1,
    "page": "ص 12",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "John Gorrie used the machine to keep people ......... when they got an illness called yellow fever.",
    "options": [
      "hot",
      "cool",
      "sad",
      "tired"
    ],
    "answer": 1,
    "page": "ص 12",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Adam and Samy are talking about visiting a foreign country. Adam: Have you ever been to a foreign country? — Samy: (1) ...",
    "options": [
      "Yes, I have."
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Adam: (2) ...? — Samy: I visited France last month.",
    "options": [
      "Which country did you visit?"
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Adam: (3) ...? — Samy: I stayed there for a week.",
    "options": [
      "How long did you stay there?"
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You are a shop assistant and want to know the customer's name and the order number.",
    "options": [
      "What's your name and the order number?"
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Your brother wastes his time watching too much TV. Advise him.",
    "options": [
      "You shouldn't waste your time."
    ],
    "answer": 0,
    "page": "ص 12",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The train to Aswan ......... at ten o'clock tomorrow morning.",
    "options": [
      "leave",
      "is leaving",
      "will leave",
      "leaves"
    ],
    "answer": 3,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Shahd bought a new dress at 20% ......... . It is very nice.",
    "options": [
      "discount",
      "deal",
      "treat",
      "complaint"
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I ......... English courses since last September.",
    "options": [
      "have",
      "had",
      "have had",
      "am having"
    ],
    "answer": 2,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Binita is a / an ......... for the disabled. She tries hard to help them.",
    "options": [
      "competitor",
      "campaigner",
      "champion",
      "astronaut"
    ],
    "answer": 1,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Sama ......... get up early. Yesterday was a holiday.",
    "options": [
      "has to",
      "didn't have to",
      "doesn't have to",
      "must"
    ],
    "answer": 1,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What does Omer use while drawing?",
    "options": [
      "He draws on paper with crayons and pencils and sometimes uses a ruler."
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Why does the headmaster walk around during the break?",
    "options": [
      "To talk to students during lunch to check that they are all behaving well."
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Which class is hard for Omer's friend?",
    "options": [
      "Math."
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Omer doesn't go to school (five - four - two - six) days a week.",
    "options": [
      "five",
      "four",
      "two",
      "six"
    ],
    "answer": 3,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The teacher says that Omer is a good pupil in (English - art - math - gym) class.",
    "options": [
      "English",
      "art",
      "math",
      "gym"
    ],
    "answer": 0,
    "page": "ص 13",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ali is talking with Sami who bought a new mobile. Ali: Congratulations! (1) ...? — Sami: I bought it yesterday.",
    "options": [
      "When did you buy it?"
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ali: (2) ...? — Sami: I bought it for 7000 LE.",
    "options": [
      "How much is it?"
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ali: Where did you buy it? — Sami: (3) ...",
    "options": [
      "From the shopping centre."
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You don't know the way to your new school. Ask someone.",
    "options": [
      "Excuse me, where is the way to school?"
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I volunteer at a/an ......... for other children with dyslexia.",
    "options": [
      "bank",
      "charity",
      "theme park",
      "theatre"
    ],
    "answer": 1,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I am ......... about being very short although my parents said that's okay.",
    "options": [
      "pleased",
      "excited",
      "embarrassed",
      "delighted"
    ],
    "answer": 2,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "......... Lama or Soha can come shopping today. Both of them are busy.",
    "options": [
      "Nether",
      "Either",
      "All",
      "Each"
    ],
    "answer": 1,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Hani has lived in Damietta ......... 10 years.",
    "options": [
      "never",
      "ever",
      "since",
      "for"
    ],
    "answer": 3,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "To ......... means to take a letter or package to a building.",
    "options": [
      "deliver",
      "encourage",
      "discuss",
      "fell"
    ],
    "answer": 0,
    "page": "ص 14",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Give a suitable title to the passage.",
    "options": [
      "Cats are man's friends."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "When do cats enjoy playing?",
    "options": [
      "when their owners are taking part in the game."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What are the differences between cats and dogs? Mention two.",
    "options": [
      "Cats don't bark or make other loud noises. It is easy to look after them. Cats don't have to be walked."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The underlined word \"They\" refers to ......... .",
    "options": [
      "cats",
      "dogs",
      "owners",
      "balls"
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The word left is the past of ......... .",
    "options": [
      "lead",
      "live",
      "leave",
      "come"
    ],
    "answer": 2,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ahmed: What do you use to travel around the city? — Maher: (1) ...",
    "options": [
      "I use the tram."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ahmed: (2) ...? — Maher: No, it is cheap.",
    "options": [
      "Is it expensive?"
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ahmed: Why do you prefer the tram? — Maher: (3) ...",
    "options": [
      "Because it is quick."
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You ask your friend about his favourite sport.",
    "options": [
      "What's your favourite sport?"
    ],
    "answer": 0,
    "page": "ص 15",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Your neighbour tells you that he won award.",
    "options": [
      "Congratulations!"
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "......... Hany was sleeping, his father came home.",
    "options": [
      "During",
      "While",
      "Before",
      "Where"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "If you have ......... , it is difficult for your brain to read and spell.",
    "options": [
      "dyslexia",
      "stomach ache",
      "headache",
      "flu"
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Why ......... called the police?",
    "options": [
      "have he",
      "has he",
      "he have",
      "he has"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "She has been sick ......... three days.",
    "options": [
      "just",
      "never",
      "since",
      "for"
    ],
    "answer": 3,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "This is a beautiful garden. The antonym of \"beautiful\" is ......... .",
    "options": [
      "old",
      "boring",
      "ugly",
      "pleased"
    ],
    "answer": 2,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "How did teachers and parents help the pupils?",
    "options": [
      "Teachers and parents helped the pupils by giving them advice and the money they needed."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Why was Hatem angry?",
    "options": [
      "Because the streets around his school were very crowded with cars and people. They were dirty, too."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What did people throw in the streets?",
    "options": [
      "Rubbish."
    ],
    "answer": 0,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The main idea of the passage is about ......... .",
    "options": [
      "money",
      "cleanliness",
      "sports",
      "computer"
    ],
    "answer": 1,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "We must put rubbish in ......... .",
    "options": [
      "schools",
      "cars",
      "streets",
      "bins"
    ],
    "answer": 3,
    "page": "ص 16",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Nora: Hi, Ali. How are you? — Ali: (1) ... I have just won an award.",
    "options": [
      "I'm fine, thanks."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Nora: Congratulations! (2) ...? — Ali: It's about writing poems.",
    "options": [
      "What's it about?"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Nora: (3) ...",
    "options": [
      "Great!"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You ask your friend how long he has played his favourite sport.",
    "options": [
      "How long have you played your favourite sport?"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You meet someone in the evening.",
    "options": [
      "Good evening."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "A bank is a place where we can (get - buy - read) money.",
    "options": [
      "get",
      "buy",
      "read"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Hesham (is - was - were) born in 1990.",
    "options": [
      "is",
      "was",
      "were"
    ],
    "answer": 1,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "We can use (a kettle - a toaster - Friday) to boil water.",
    "options": [
      "a kettle",
      "a toaster",
      "Friday"
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The sky is dark. It (will - is going to - is going) rain.",
    "options": [
      "will",
      "is going to",
      "is going"
    ],
    "answer": 1,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Nada had a sports (school - scholar - scholarship) to go to Columbia university.",
    "options": [
      "school",
      "scholar",
      "scholarship"
    ],
    "answer": 2,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Who come to Egypt?",
    "options": [
      "Tourists."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Why do tourists go to Luxor?",
    "options": [
      "To enjoy its wonderful historic places such as the Valley of the Kings."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What can you see inside the Egyptian Museum?",
    "options": [
      "Treasures."
    ],
    "answer": 0,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Tourists enjoy visiting (Luxor - Cairo - all of these cities) .",
    "options": [
      "Luxor",
      "Cairo",
      "all of these cities"
    ],
    "answer": 2,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The High Dam is found in (Luxor - Aswan - Giza) .",
    "options": [
      "Luxor",
      "Aswan",
      "Giza"
    ],
    "answer": 1,
    "page": "ص 17",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ahmed: (1) ...? — The tourist: I come from America.",
    "options": [
      "Where do you come from?"
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ahmed: How long will you stay here? — The tourist: (2) ...",
    "options": [
      "Two weeks."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ahmed: (3) ...? — The tourist: I will visit the Pyramids and Luxor temples.",
    "options": [
      "What will you visit in Egypt?"
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Someone asks you about the way to the bank.",
    "options": [
      "Go along this road and then turn left. / …"
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You suggest going for a walk.",
    "options": [
      "I suggest going for a walk."
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Have you ever ......... cake?",
    "options": [
      "make",
      "made",
      "making",
      "makes"
    ],
    "answer": 1,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "My mother always gets up ......... 7 a.m.",
    "options": [
      "at",
      "in",
      "on",
      "of"
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What time ......... the next train?",
    "options": [
      "do",
      "does",
      "did",
      "is"
    ],
    "answer": 3,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "......... Alexandria and Port Said are on the sea.",
    "options": [
      "Both",
      "Either",
      "Neither",
      "None"
    ],
    "answer": 0,
    "page": "ص 18",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What time does Sameer start school?",
    "options": [
      "At 8."
    ],
    "answer": 0,
    "page": "ص 19",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "How does Sameer go to school?",
    "options": [
      "By bus."
    ],
    "answer": 0,
    "page": "ص 19",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Where does Sameer live?",
    "options": [
      "Beni Suef."
    ],
    "answer": 0,
    "page": "ص 19",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Sameer has ......... for breakfast.",
    "options": [
      "milk",
      "cheese",
      "cheese with milk",
      "cheese with coffee"
    ],
    "answer": 2,
    "page": "ص 19",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Sameer is in ......... school.",
    "options": [
      "nursery",
      "primary",
      "preparatory",
      "secondary"
    ],
    "answer": 2,
    "page": "ص 19",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Noor: Have you ever been to an aquarium? — Samia: (1) ...",
    "options": [
      "Yes, I have."
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Noor: (2) ...? — Samia: I saw a lot of sea animals.",
    "options": [
      "What did you see there?"
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Noor: (3) ...? — Samia: I went with my family.",
    "options": [
      "Who did you go there with?"
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Invite your friend to your sister's wedding.",
    "options": [
      "I invite you to my sister's wedding."
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Yunis has passed his driving test.",
    "options": [
      "Congratulations!"
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The film was terrible. I think it was the ......... film I've ever seen.",
    "options": [
      "best",
      "worst",
      "worse",
      "better"
    ],
    "answer": 1,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What ......... the castle look like after the repairs?",
    "options": [
      "will",
      "has",
      "do",
      "is"
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "I live ......... a small village in the south of Egypt.",
    "options": [
      "on",
      "at",
      "in",
      "out"
    ],
    "answer": 2,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "My phone is not working! I need to ......... the battery.",
    "options": [
      "turn",
      "changed",
      "charge",
      "sell"
    ],
    "answer": 2,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "How long ago ......... in this house?",
    "options": [
      "you have lived",
      "you live",
      "did you live",
      "have lived"
    ],
    "answer": 2,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What language does the writer use?",
    "options": [
      "Sign language."
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "How long has the writer been in a local school?",
    "options": [
      "Three years."
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What do his friends do to help him?",
    "options": [
      "Some of them have learnt some sign language, so they can help me, too."
    ],
    "answer": 0,
    "page": "ص 20",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "He went to a special school for ......... children.",
    "options": [
      "deaf",
      "blind",
      "dumb",
      "clever"
    ],
    "answer": 0,
    "page": "ص 21",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "There is only ......... in the class who has hearing problems.",
    "options": [
      "one",
      "two",
      "three",
      "none"
    ],
    "answer": 0,
    "page": "ص 21",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Magdy is talking to Sabry who broke his leg during the weekend. Magdy: Hello, Sabry. How was your weekend? — Sabry: Oh, it was terrible. Magdy: (1) ...?",
    "options": [
      "Why?"
    ],
    "answer": 0,
    "page": "ص 21",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Magdy: Oh dear! How did it happen? — Sabry: (2) ...",
    "options": [
      "I was playing football."
    ],
    "answer": 0,
    "page": "ص 21",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Magdy: I hope you will get better soon. — Sabry: (3) ...",
    "options": [
      "Thanks."
    ],
    "answer": 0,
    "page": "ص 21",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You have heard that your brother has just passed his exams.",
    "options": [
      "Congratulations!"
    ],
    "answer": 0,
    "page": "ص 21",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You don't like your friend's suggestion about going to the cinema.",
    "options": [
      "I don't like going to the cinema. Let's go somewhere else."
    ],
    "answer": 0,
    "page": "ص 21",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "It was a real ......... to climb that mountain, but we succeeded.",
    "options": [
      "challenge",
      "speech",
      "cause",
      "result"
    ],
    "answer": 0,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The tourists were very ......... to see snow on the Pyramids.",
    "options": [
      "surprise",
      "surprises",
      "surprising",
      "surprised"
    ],
    "answer": 3,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Marwa has ......... a music club. She wants to learn to play the piano.",
    "options": [
      "discovered",
      "joined",
      "volunteered",
      "achieved"
    ],
    "answer": 1,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "......... the laptop and the microwave are on sale.",
    "options": [
      "Neither",
      "Either",
      "Both",
      "None"
    ],
    "answer": 2,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The unkind text messages made her feel really ......... .",
    "options": [
      "upset",
      "ugly",
      "noisy",
      "positive"
    ],
    "answer": 0,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "When did the woman's books fall down?",
    "options": [
      "When the strange man came near the woman he bumped into her."
    ],
    "answer": 0,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Where was the woman going?",
    "options": [
      "To the bank."
    ],
    "answer": 0,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Did the woman get angry of the strange man?",
    "options": [
      "Yes, she did."
    ],
    "answer": 0,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "People hurried to catch the man because they thought he was ......... .",
    "options": [
      "blind",
      "happy",
      "thief",
      "strange"
    ],
    "answer": 2,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The man was holding a stick to ......... .",
    "options": [
      "help him find his way",
      "see with it",
      "play with it",
      "call a taxi"
    ],
    "answer": 0,
    "page": "ص 22",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "A tourist wants to book a ticket to Aswan. Assistant: Good morning. How can I help you, sir? — Tourist: Good morning. (1) ...?",
    "options": [
      "Can I book a ticket to Aswan?"
    ],
    "answer": 0,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Assistant: Of course, sir. — Tourist: (2) ...? Assistant: It leaves in half an hour.",
    "options": [
      "When does it leave?"
    ],
    "answer": 0,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Tourist: How much is the ticket? — Assistant: (3) ...",
    "options": [
      "100 pounds."
    ],
    "answer": 0,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Your friend asks you about your favourite hobby.",
    "options": [
      "My favourite hobby is reading."
    ],
    "answer": 0,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You have ordered a kettle online, but the delivery is late. You make a complaint.",
    "options": [
      "I have a complaint. I have ordered a kettle online, but the delivery is late."
    ],
    "answer": 0,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "We have English ......... 10 a.m. on Saturday.",
    "options": [
      "at",
      "in",
      "on",
      "off"
    ],
    "answer": 0,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The film hasn't finished. It ......... at nine o'clock.",
    "options": [
      "end",
      "ended",
      "will end",
      "ends"
    ],
    "answer": 3,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You should ......... your friends carefully.",
    "options": [
      "pick",
      "choose",
      "take",
      "have"
    ],
    "answer": 1,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Ahmed helps young engineers to ......... their goals.",
    "options": [
      "design",
      "give",
      "enter",
      "achieve"
    ],
    "answer": 3,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What kind of books are you ......... in?",
    "options": [
      "interesting",
      "interested",
      "interest",
      "interests"
    ],
    "answer": 1,
    "page": "ص 23",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What is the main idea of the passage?",
    "options": [
      "Online shopping."
    ],
    "answer": 0,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "How is the internet useful for businessmen?",
    "options": [
      "It is an important way for businessmen to increase their business and save a lot of money which helps them to make a discount on many products."
    ],
    "answer": 0,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What does the underlined pronoun them refer to?",
    "options": [
      "Businessmen."
    ],
    "answer": 0,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Online shopping saves ......... .",
    "options": [
      "both time and money",
      "neither time or money",
      "product",
      "mobile"
    ],
    "answer": 0,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You don't have to face crowded places. The word crowded is the same meaning of ......... .",
    "options": [
      "free",
      "busy",
      "empty",
      "arrive"
    ],
    "answer": 1,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "A man who wants to buy a pair of brown shoes. Man: Excuse me. I'm trying to find a pair of brown shoes. — Assistant: (1) ...?",
    "options": [
      "What size do you want?"
    ],
    "answer": 0,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Assistant: Just a minute. Try this one. — Man: That sounds good. (2) ...? Assistant: 75 pounds.",
    "options": [
      "How much is it?"
    ],
    "answer": 0,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Man: Here you are. Thank you so much. — Assistant: (3) ...",
    "options": [
      "You're welcome."
    ],
    "answer": 0,
    "page": "ص 24",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "You want to know how long your friend has been living in his house.",
    "options": [
      "How long have you been living in this house?"
    ],
    "answer": 0,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Are you going to the museum ......... Saturday?",
    "options": [
      "to",
      "on",
      "with",
      "in"
    ],
    "answer": 1,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "We used to live in the ......... , but we moved to a city.",
    "options": [
      "account",
      "count",
      "countryside",
      "discount"
    ],
    "answer": 2,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Jim and I went on a ......... going down the river.",
    "options": [
      "raft",
      "drat",
      "drive",
      "fast"
    ],
    "answer": 0,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "What is different about the clothes firefighters wear?",
    "options": [
      "firefighters must wear clothes that are made of special material that does not burn."
    ],
    "answer": 0,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Why do doctors wear masks?",
    "options": [
      "To stop them from becoming ill."
    ],
    "answer": 0,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "In which other jobs do people wear special clothes? (two jobs)",
    "options": [
      "Engineers and builders."
    ],
    "answer": 0,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "The word \"boots\" is a kind of ......... .",
    "options": [
      "shoes",
      "hats",
      "shows"
    ],
    "answer": 0,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  },
  {
    "q": "Firefighters save people from the ......... .",
    "options": [
      "far",
      "fire",
      "thieves"
    ],
    "answer": 1,
    "page": "ص 25",
    "source": "Five Stars — 16 امتحان محافظات لطلاب الأزهر (ملف منشور أكتوبر 2023، امتحانات يناير 2023)، مسح مقروء بصريًا",
    "explain": ""
  }
];
  t.questions = t.questions.concat(add);
})();
