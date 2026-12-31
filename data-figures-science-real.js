/* صور فوتوغرافية حقيقية — العلوم، الوحدة الأولى. بتتضاف جنب أشكال الكتاب مش بديل عنها.
   الرخصة والمؤلف لكل صورة من extmetadata بتاع ملف كومنز. الجدول الكامل: docs/science-unit1-photos.md */
(function () {
  'use strict';
  var FIG = (window.FIGURES = window.FIGURES || {});
  FIG['science'] = FIG['science'] || {};
  var REAL = {
    "science:0:0": [
      { src: "assets/figures/science/science-0-0-r01.jpg", caption: "سحاحة معيارية مدرّجة — الأداة اللي بتقيس حجم المحلول بدقة في التفاعل", credit: "Gemsgy · CC BY-SA 4.0", license: "CC BY-SA 4.0", license_url: "https://creativecommons.org/licenses/by-sa/4.0", source: "https://commons.wikimedia.org/wiki/File:50_mL_Buret.jpg" },
      { src: "assets/figures/science/science-0-0-r02.jpg", caption: "سحاحة تاريخية (١٨٩٥) لمعايرة عسر الماء — نفس فكرة السحاحة المعيارية", credit: "valeg96 · Public domain", license: "Public domain", license_url: "", source: "https://commons.wikimedia.org/wiki/File:Burette_for_hydrotimetric_titrations_(Alessandri_1895.41).png" },
      { src: "assets/figures/science/science-0-0-r03.jpg", caption: "ماغنسيوم بيحترق بلهب أبيض ساطع — كل الضوء في الصورة جاي من التفاعل نفسه", credit: "Scohen2017 · CC BY 4.0", license: "CC BY 4.0", license_url: "https://creativecommons.org/licenses/by/4.0", source: "https://commons.wikimedia.org/wiki/File:Blue_Money.jpg" },
    ],
    "science:0:1": [
      { src: "assets/figures/science/science-0-1-r05.jpg", caption: "المحوّل الحفزي في السيارة — بيحوّل الغازات الضارة لغير ضارة", credit: "Oak Ridge National Laboratory · CC BY 2.0", license: "CC BY 2.0", license_url: "https://creativecommons.org/licenses/by/2.0", source: "https://commons.wikimedia.org/wiki/File:Catalytic_converter_(4292886769).jpg" },
      { src: "assets/figures/science/science-0-1-r03.jpg", caption: "سحابة دخان من مدخنة مصنع — تلوث الهواء الصناعي", credit: "Walter Baxter · CC BY-SA 2.0", license: "CC BY-SA 2.0", license_url: "https://creativecommons.org/licenses/by-sa/2.0", source: "https://commons.wikimedia.org/wiki/File:A_smoke_plume_from_the_Dunbar_Cement_Works_chimney_-_geograph.org.uk_-_3220320.jpg" },
      { src: "assets/figures/science/science-0-1-r04.jpg", caption: "دخان مدخنة كثيف: أكاسيد الكبريت والنيتروجين ومواد عالقة", credit: "Rick Carn · CC BY-SA 2.0", license: "CC BY-SA 2.0", license_url: "https://creativecommons.org/licenses/by-sa/2.0", source: "https://commons.wikimedia.org/wiki/File:Chimney_Smoke,_Duck_%5E_Drake_-_geograph.org.uk_-_2738141.jpg" },
    ],
    "science:0:2": [
      { src: "assets/figures/science/science-0-2-r04.jpg", caption: "الحويصلات الهوائية والشعيرات الدموية — مكان تبادل الغازات", credit: "User:Pdefer, Translated into Arabic by User:AhMedRMaaty · CC BY-SA 3.0", license: "CC BY-SA 3.0", license_url: "http://creativecommons.org/licenses/by-sa/3.0/", source: "https://commons.wikimedia.org/wiki/File:Alveoli_diagram_ar.png" },
      { src: "assets/figures/science/science-0-2-r05.jpg", caption: "تصلب الشرايين: لويحة دهنية سدّت تجويف الشريان", credit: "Patho · CC BY-SA 3.0", license: "CC BY-SA 3.0", license_url: "https://creativecommons.org/licenses/by-sa/3.0", source: "https://commons.wikimedia.org/wiki/File:Atherosclerosis,_HE_7.JPG" },
      { src: "assets/figures/science/science-0-2-r02.jpg", caption: "مخطط تشريحي كامل لجسم الإنسان (NIH) — الرئتين والشعب الهوائية جزء منه", credit: "Courtesy of NIAID Ryan Kissinger · Public domain", license: "Public domain", license_url: "", source: "https://commons.wikimedia.org/wiki/File:Human_Anatomy_(NIH_BioArt_519_-_657942).png" },
      { src: "assets/figures/science/science-0-2-r01.jpg", caption: "نبات التبغ (Nicotiana tabacum) — أوراقه هي مصدر دخان السيجارة", credit: "Steffen Bauer SaatPilot · CC BY 4.0", license: "CC BY 4.0", license_url: "https://creativecommons.org/licenses/by/4.0", source: "https://commons.wikimedia.org/wiki/File:Nicotiana_tabacum_(cultivated_tobacco),_view_2_(SaatPilot).jpg" },
      { src: "assets/figures/science/science-0-2-r03.jpg", caption: "أشعة سينية لرئة مدخن مصاب بانتفاخ رئوي (emphysema)", credit: "Mikael Häggström · CC0", license: "CC0", license_url: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", source: "https://commons.wikimedia.org/wiki/File:Chest_radiograph_of_a_lung_with_Kerley_B_lines.jpg" },
    ],
  };
  Object.keys(REAL).forEach(function (k) {
    var list = FIG['science'][k] || (FIG['science'][k] = []), have = {};
    for (var i = 0; i < list.length; i++) have[list[i].src] = 1;
    for (var j = 0; j < REAL[k].length; j++) if (!have[REAL[k][j].src]) list.push(REAL[k][j]);
  });
  window.PHOTO_CREDITS = REAL;
})();
