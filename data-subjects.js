/* المواد ومراجعها الرسمية. status: verified = المنهج مستخرج من الكتاب الرسمي،
   pending = لم يُستخرج بعد، partial = جزء مستخرج */
window.SUBJECTS = [
  { id:"fiqh", name:"الفقه", icon:"⚖", weight:6, status:"partial",
    examIds:["fiqh"],
    books:[
      { title:"الفقه الشافعي — الصف الثالث الإعدادي (كتاب الطالب)", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%A7%D9%84%D9%81%D9%82%D9%87%20%D8%A7%D9%84%D8%B4%D8%A7%D9%81%D8%B9%D9%8A%20-%20%D8%A7%D9%84%D8%B5%D9%81%20%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%20%D8%A7%D9%84%D8%A7%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A.pdf", madhhab:"shafii" },
      { title:"الفقه الحنفي — الصف الثالث الإعدادي (كتاب الطالب)", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%A7%D9%84%D9%81%D9%82%D9%87%20%D8%A7%D9%84%D8%AD%D9%86%D9%81%D9%8A%20-%D8%A7%D9%84%D8%B5%D9%81%20%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%20%D8%A7%D9%84%D8%A7%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A.pdf", madhhab:"hanafi" },
      { title:"الفقه المالكي — الصف الثالث الإعدادي (كتاب الطالب)", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%A7%D9%84%D9%81%D9%82%D9%87%20%D8%A7%D9%84%D9%85%D8%A7%D9%84%D9%83%D9%8A%20-%20%D8%A7%D9%84%D8%B5%D9%81%20%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%20%D8%A7%D9%84%D8%A7%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A.pdf", madhhab:"maliki" }
    ]},
  /* بنك الفقه الحنفي: الجدول فيه ورقة «الفقه» واحدة (٢٠٢٧-٠١-١٣) ومفيش ورقة اسمها فقه حنفي،
     فالمادة مسجّلة بلا موعد امتحان بدل ما نخترع تاريخ أو نربطها بورقة مش بتاعتها. */
  { id:"fiqh_hanafi", name:"الفقه الحنفي", icon:"⚖", weight:6, status:"verified",
    examIds:[],
    books:[{ title:"الفقه الحنفي — الصف الثالث الإعدادي (كتاب الطالب)", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%A7%D9%84%D9%81%D9%82%D9%87%20%D8%A7%D9%84%D8%AD%D9%86%D9%81%D9%8A%20-%D8%A7%D9%84%D8%B5%D9%81%20%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%20%D8%A7%D9%84%D8%A7%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A.pdf", madhhab:"hanafi" }]},
  { id:"arabic1", name:"اللغة العربية — النحو والصرف", icon:"✒", weight:6, status:"verified",
    examIds:["arabic1"],
    books:[{ title:"اللغة العربية — الصف الثالث الإعدادي، الترم الأول", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%B9%D8%B1%D8%A8%D9%8A3%D8%B9%20-%201.pdf" }]},
  { id:"arabic2", name:"اللغة العربية — المطالعة والنصوص وفنون الكتابة", icon:"✎", weight:6, status:"verified",
    examIds:["arabic2"],
    books:[{ title:"اللغة العربية — الصف الثالث الإعدادي، الترم الأول", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%B9%D8%B1%D8%A8%D9%8A3%D8%B9%20-%201.pdf" }]},
  { id:"osoul1", name:"أصول الدين — الحديث والسيرة", icon:"☪", weight:6, status:"verified",
    examIds:["osoul1"],
    books:[{ title:"أصول الدين — الصف الثالث الإعدادي (كتاب الطالب)", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%A7%D8%B5%D9%88%D9%84%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20-%20%D8%A7%D9%84%D8%B5%D9%81%20%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%20%D8%A7%D9%84%D8%A7%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A.pdf" }]},
  { id:"osoul2", name:"أصول الدين — التفسير والتوحيد", icon:"☪", weight:6, status:"verified",
    examIds:["osoul2"],
    books:[{ title:"أصول الدين — الصف الثالث الإعدادي (كتاب الطالب)", url:"https://mtrl.azhar.gov.eg/education/books-2026/prep/%D8%A7%D8%B5%D9%88%D9%84%20%D8%A7%D9%84%D8%AF%D9%8A%D9%86%20-%20%D8%A7%D9%84%D8%B5%D9%81%20%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%20%D8%A7%D9%84%D8%A7%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A.pdf" }]},
  { id:"science", name:"العلوم العامة والصحة", icon:"⚗", weight:6, weak:true, status:"partial", examIds:["science"], books:[] },
  { id:"social", name:"الدراسات الاجتماعية", icon:"🗺", weight:5, status:"partial", examIds:["social"], books:[] },
  { id:"math", name:"الرياضيات", icon:"∑", weight:7, weak:true, algebra:true, status:"partial", examIds:["math"], books:[] },
  { id:"english", name:"اللغة الأجنبية (الإنجليزية)", icon:"A", weight:7, weak:true, status:"verified",
    examIds:["english"],
    books:[{ title:"خطة توزيع المنهج الرسمية (اللغة الإنجليزية)", url:"https://mtrl.azhar.gov.eg/education/" },
           { title:"Rays of Wisdom — Prep.3 (كتاب المستوى)", url:"https://mtrl.azhar.gov.eg/education/raysofwisdom/prep/Rays%20of%20Wisdom%20Prep.3%20.pdf" }]},
  { id:"culture", name:"الثقافة الإسلامية", icon:"☾", weight:5, status:"partial",
    examIds:["culture"],
    books:[{ title:"الثقافة الإسلامية — الصف الثالث الإعدادي", url:"https://mtrl.azhar.gov.eg/education/books-2025/prep/prep3/%D8%A7%D9%84%D8%AB%D9%82%D8%A7%D9%81%D8%A9%20%D8%A7%D9%84%D8%A5%D8%B3%D9%84%D8%A7%D9%85%D9%8A%D8%A9.pdf" }]},
  { id:"quran", name:"القرآن الكريم وتجويده", icon:"﷽", weight:6, weak:true, status:"pending", examIds:["quran"], books:[] },
  { id:"computer", name:"الكمبيوتر وتكنولوجيا المعلومات", icon:"⌘", weight:3, status:"partial", examIds:["computer"], books:[] },
  { id:"art", name:"التربية الفنية", icon:"❖", weight:2, status:"pending", examIds:["art"], books:[] },
  { id:"advanced", name:"المستوى الرفيع", icon:"★", weight:5, weak:true, status:"pending", examIds:["advanced"], optional:true, books:[] }
];
