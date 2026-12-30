/* export/paginate.js — سكربت التقسيم اللي بيشتغل جوّه صفحة HTML قبل الطباعة.
   بيقيس كل عنصر ويوزّعه على صفحات ثابتة الارتفاع، ويقسّم الجداول على حدود الصفوف
   مع تكرار صف العنوان، وبعدين يكتب أرقام صفحات الفهرس والتذييل. */
"use strict";

function script(opts) {
  opts = opts || {};
  var LIMIT = opts.limit || 936;
  var FOOT = JSON.stringify(opts.footer || "");
  return "(function(){" +
    "var LIMIT=" + LIMIT + ",FOOT=" + FOOT + ";" +
    "function px(n){return n||0;}" +
    "function h(el){return el.getBoundingClientRect().height;}" +
    "function mh(el){var s=getComputedStyle(el);return h(el)+px(parseFloat(s.marginTop))+px(parseFloat(s.marginBottom));}" +
    "function run(){" +
    "var book=document.getElementById('book'),src=document.getElementById('src');" +
    "if(!book||!src)return;" +
    /* تفكيك بلوك الفهرس إلى عنوان + جدول */
    "var flat=[];" +
    "Array.prototype.slice.call(src.children).forEach(function(el){" +
    "  if(el.classList&&el.classList.contains('toc')){Array.prototype.slice.call(el.children).forEach(function(c){flat.push(c);});}" +
    "  else flat.push(el);" +
    "});" +
    /* فهرس المحتويات: نبنيه قبل التقسيم عشان ارتفاعه يتحسب صح */
    "var tocTable=src.querySelector('#toc-body table'),tocEntries=[];" +
    "if(tocTable){" +
    "  var seen=[];" +
    "  Array.prototype.forEach.call(src.querySelectorAll('[data-toc]'),function(el){" +
    "    seen.push({el:el,lvl:+el.dataset.toc,text:el.textContent.trim()});" +
    "  });" +
    "  var body=tocTable.querySelector('tbody');" +
    "  body.innerHTML=seen.map(function(e){return '<tr class=\"lvl'+e.lvl+'\"><td>'+e.text.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];})+'</td><td class=\"pg\" data-pg>—</td></tr>';}).join('');" +
    "  tocEntries=seen;" +
    "}" +
    "var pages=[],cur=null,used=0,foot=null;" +
    "function newPage(){cur=document.createElement('div');cur.className='page';" +
    "  var f=document.createElement('div');f.className='pfoot';f.setAttribute('data-foot','1');" +
    "  f.style.cssText='position:absolute;bottom:2px;left:0;right:0;text-align:center;font-size:8pt;color:#6b6b6b;border-top:1px solid #dfe6e1;padding-top:3px';" +
    "  f.textContent=FOOT;foot=f;cur.appendChild(f);book.appendChild(cur);pages.push(cur);used=0;}" +
    "function place(el,hh){cur.insertBefore(el,foot);used+=hh;}" +
    "function ensure(hh){if(used+hh>LIMIT)newPage();}" +
    "function tableRows(tbl){return Array.prototype.slice.call(tbl.querySelectorAll('tbody tr'));}" +
    "function placeTable(tbl){" +
    "  var rows=tableRows(tbl);" +
    "  if(!rows.length){ensure(mh(tbl));place(tbl,mh(tbl));return;}" +
    "  var total=mh(tbl);" +
    "  if(used+total<=LIMIT){place(tbl,total);return;}" +
    "  var i=0;" +
    "  while(i<rows.length){" +
    "    var part=tbl.cloneNode(true);" +
    "    var pb=part.querySelector('tbody');pb.innerHTML='';" +
    "    var taken=0;" +
    "    part.style.margin='0';" +
    "    cur.insertBefore(part,foot);" +
    "    var base=mh(part);" +
    "    if(used+base>LIMIT){cur.removeChild(part);newPage();continue;}" +
    "    var fit=0;" +
    "    while(i+fit<rows.length){" +
    "      pb.appendChild(rows[i+fit].cloneNode(true));" +
    "      if(used+mh(part)>LIMIT){pb.removeChild(pb.lastChild);break;}" +
    "      fit++;" +
    "    }" +
    "    if(fit===0){cur.removeChild(part);newPage();continue;}" +
    "    used+=mh(part);" +
    "    for(var k=0;k<fit;k++){rows[i+k].parentNode.removeChild(rows[i+k]);}" +
    "    i+=fit;" +
    "    if(i<rows.length)newPage();" +
    "  }" +
    "  tbl.parentNode&&tbl.parentNode.removeChild(tbl);" +
    "}" +
    "newPage();" +
    "for(var idx=0;idx<flat.length;idx++){" +
    "  var el=flat[idx];" +
    "  if(el.dataset&&el.dataset.br!==undefined){if(used>0)newPage();continue;}" +
    "  if(el.parentNode&&el.parentNode.id==='src'&&el.classList&&el.classList.contains('cover')){place(el,0);newPage();continue;}" +
    "  var hh=mh(el);" +
    "  if(el.tagName==='TABLE'&&el.getAttribute('data-split')==='rows'){placeTable(el);continue;}" +
    "  if(/^H[123]$/.test(el.tagName)){" +
    "    var nxt=flat[idx+1];var nh=nxt?mh(nxt):0;" +
    "    if(used>0&&used+hh+Math.min(nh,LIMIT*0.4)>LIMIT)newPage();" +
    "  }" +
    "  if(hh>LIMIT){/* عنصر أطول من صفحة: يتقصّ عند حدّ الصفحة */}" +
    "  ensure(hh);" +
    "  var pgIdx=pages.length;" +
    "  place(el,hh);" +
    "  if(el.dataset&&el.dataset.toc)el.setAttribute('data-page',String(pgIdx));" +
    "}" +
    "/* أرقام صفحات الفهرس */" +
    "if(tocTable){" +
    "  var pgs=tocTable.querySelectorAll('tbody td[data-pg]');" +
    "  tocEntries.forEach(function(e,i){if(pgs[i])pgs[i].textContent=String(e.el.getAttribute('data-page')||'');});" +
    "}" +
    "/* التذييل: صفحة X من N */" +
    "var N=pages.length;" +
    "pages.forEach(function(p,i){" +
    "  var f=p.querySelector('[data-foot]');" +
    "  if(f)f.textContent=(FOOT?FOOT+' — ':'')+'صفحة '+(i+1)+' من '+N;" +
    "});" +
    "window.__pages=N;window.__ready=true;document.title='READY:'+N;" +
    "}" +
    "if(document.fonts&&document.fonts.ready){document.fonts.ready.then(run);}else{window.addEventListener('load',run);}" +
    "})();";
}

module.exports = script;
