/* export/docx-parts.js — أجزاء حزمة .docx الثابتة (أنماط، إعدادات، ترويسة، تذييل، جدول خطوط). */
"use strict";

var FONT = "Noto Naskh Arabic";
var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

function contentTypes(hasFonts) {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    (hasFonts ? '<Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/>' : '') +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
    '<Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>' +
    '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' +
    '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
    '</Types>';
}

function rootRels() {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
    '</Relationships>';
}

function documentRels() {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '<Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' +
    '<Relationship Id="rIdFontTable" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>' +
    '<Relationship Id="rIdHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>' +
    '<Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
    '</Relationships>';
}

function fontTableRels(hasFonts) {
  if (!hasFonts) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  }
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rIdFontReg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font1.odttf"/>' +
    '<Relationship Id="rIdFontBold" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font2.odttf"/>' +
    '</Relationships>';
}

function fontTable(embed) {
  var embeds = "";
  if (embed) {
    embeds = '<w:embedRegular r:id="rIdFontReg" w:fontKey="' + embed.regular.key + '" w:subsetted="false"/>' +
      '<w:embedBold r:id="rIdFontBold" w:fontKey="' + embed.bold.key + '" w:subsetted="false"/>';
  }
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:fonts ' + NS + '>' +
    '<w:font w:name="' + FONT + '"><w:altName w:val="Tahoma"/><w:charset w:val="B2"/><w:family w:val="roman"/>' +
    '<w:pitch w:val="variable"/>' + embeds + '</w:font>' +
    '<w:font w:name="Tahoma"><w:charset w:val="B2"/><w:family w:val="swiss"/><w:pitch w:val="variable"/></w:font>' +
    '</w:fonts>';
}

function styles() {
  function h(id, name, lvl, sz, color) {
    return '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + name + '"/><w:basedOn w:val="Normal"/>' +
      '<w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:outlineLvl w:val="' + lvl + '"/>' +
      '<w:spacing w:before="280" w:after="140"/><w:jc w:val="right"/><w:bidi/></w:pPr>' +
      '<w:rPr><w:b/><w:bCs/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/><w:color w:val="' + color + '"/></w:rPr></w:style>';
  }
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:styles ' + NS + '>' +
    '<w:docDefaults><w:rPrDefault><w:rPr>' +
    '<w:rFonts w:ascii="' + FONT + '" w:hAnsi="' + FONT + '" w:cs="' + FONT + '" w:eastAsia="' + FONT + '"/>' +
    '<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:bidi="ar-EG"/>' +
    '</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:bidi/>' +
    '<w:spacing w:after="120" w:line="288" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
    h("Heading1", "heading 1", 0, 32, "1F3A2E") +
    h("Heading2", "heading 2", 1, 27, "2C5545") +
    h("Heading3", "heading 3", 2, 24, "3A3A3A") +
    '<w:style w:type="paragraph" w:styleId="CellText"><w:name w:val="Cell Text"/><w:basedOn w:val="Normal"/>' +
    '<w:pPr><w:bidi/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="right"/></w:pPr>' +
    '<w:rPr><w:sz w:val="17"/><w:szCs w:val="17"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="CellHead"><w:name w:val="Cell Head"/><w:basedOn w:val="Normal"/>' +
    '<w:pPr><w:bidi/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="right"/></w:pPr>' +
    '<w:rPr><w:b/><w:bCs/><w:sz w:val="17"/><w:szCs w:val="17"/><w:color w:val="FFFFFF"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="CoverTitle"><w:name w:val="Cover Title"/><w:basedOn w:val="Normal"/>' +
    '<w:pPr><w:bidi/><w:spacing w:before="2400" w:after="240"/><w:jc w:val="center"/></w:pPr>' +
    '<w:rPr><w:b/><w:bCs/><w:sz w:val="56"/><w:szCs w:val="56"/><w:color w:val="1F3A2E"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="CoverLine"><w:name w:val="Cover Line"/><w:basedOn w:val="Normal"/>' +
    '<w:pPr><w:bidi/><w:spacing w:before="60" w:after="60"/><w:jc w:val="center"/></w:pPr>' +
    '<w:rPr><w:sz w:val="24"/><w:szCs w:val="24"/><w:color w:val="4A4A4A"/></w:rPr></w:style>' +
    '</w:styles>';
}

function settings() {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:settings ' + NS + '>' +
    '<w:updateFields w:val="true"/>' +
    '<w:defaultTabStop w:val="720"/>' +
    '<w:characterSpacingControl w:val="doNotCompress"/>' +
    '<w:themeFontLang w:val="en-US" w:bidi="ar-EG"/>' +
    '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>' +
    '</w:settings>';
}

function header(text) {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:hdr ' + NS + '><w:p><w:pPr><w:bidi/><w:jc w:val="right"/>' +
    '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="B9C6BF"/></w:pBdr>' +
    '<w:spacing w:after="0"/></w:pPr>' +
    '<w:r><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/><w:color w:val="6B6B6B"/><w:rtl/></w:rPr>' +
    '<w:t xml:space="preserve">' + text + '</w:t></w:r></w:p></w:hdr>';
}

function footer(agent) {
  function fld(instr) {
    return '<w:r><w:fldChar w:fldCharType="begin"/></w:r>' +
      '<w:r><w:instrText xml:space="preserve"> ' + instr + ' </w:instrText></w:r>' +
      '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' +
      '<w:r><w:t>1</w:t></w:r>' +
      '<w:r><w:fldChar w:fldCharType="end"/></w:r>';
  }
  var rpr = '<w:rPr><w:sz w:val="17"/><w:szCs w:val="17"/><w:color w:val="555555"/><w:rtl/></w:rPr>';
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:ftr ' + NS + '><w:p><w:pPr><w:bidi/><w:jc w:val="center"/><w:spacing w:before="0" w:after="0"/></w:pPr>' +
    '<w:r>' + rpr + '<w:t xml:space="preserve">صفحة </w:t></w:r>' + fld("PAGE") +
    '<w:r>' + rpr + '<w:t xml:space="preserve"> من </w:t></w:r>' + fld("NUMPAGES") +
    '<w:r>' + rpr + '<w:t xml:space="preserve"> — ' + agent + '</w:t></w:r>' +
    '</w:p></w:ftr>';
}

function coreXml(title, agent, isoDate) {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
    'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
    'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
    '<dc:title>' + title + '</dc:title>' +
    '<dc:creator>' + agent + '</dc:creator>' +
    '<cp:lastModifiedBy>' + agent + '</cp:lastModifiedBy>' +
    '<dcterms:created xsi:type="dcterms:W3CDTF">' + isoDate + '</dcterms:created>' +
    '<dcterms:modified xsi:type="dcterms:W3CDTF">' + isoDate + '</dcterms:modified>' +
    '</cp:coreProperties>';
}

function appXml() {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" ' +
    'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
    '<Application>AzharTeacher Export</Application></Properties>';
}

module.exports = {
  FONT: FONT,
  contentTypes: contentTypes,
  rootRels: rootRels,
  documentRels: documentRels,
  fontTableRels: fontTableRels,
  fontTable: fontTable,
  styles: styles,
  settings: settings,
  header: header,
  footer: footer,
  coreXml: coreXml,
  appXml: appXml
};
