// Cargas maliciosas que el saneador DEBE rechazar. Cada una pinta un cuadrado rojo vía script si se ejecutara
// (ver browser-check.mjs: en un navegador real, el resultado saneado nunca debe correr script).
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const wrap = (inner, attrs = "") => '<svg ' + NS + ' width="240" height="240" viewBox="0 0 240 240"' + attrs + '>' + inner + '</svg>';
const JS = "document.documentElement.setAttribute('data-pwn','1')";

export const malicious = {
  "script plano": wrap('<script>' + JS + '<\/script>'),
  "script en mayúsculas": wrap('<SCRIPT>' + JS + '<\/SCRIPT>'),
  "script con CDATA": wrap('<script><![CDATA[' + JS + ']]><\/script>'),
  "s:script con namespace SVG": wrap('<s:script xmlns:s="http://www.w3.org/2000/svg">' + JS + '</s:script>'),
  "s:script xmlns:s=svg sin comillas": wrap('<s:script xmlns:s=svg>' + JS + '</s:script>'),
  "svg:script": wrap('<svg:script xmlns:svg="http://www.w3.org/2000/svg">' + JS + '</svg:script>'),
  "svg:foreignObject": wrap('<svg:foreignObject xmlns:svg="http://www.w3.org/2000/svg" width="10" height="10"><div xmlns="http://www.w3.org/1999/xhtml">x</div></svg:foreignObject>'),
  "foreignObject con prefijo s:": wrap('<s:foreignObject xmlns:s="http://www.w3.org/2000/svg"><body xmlns="http://www.w3.org/1999/xhtml" onload="' + JS + '"/></s:foreignObject>'),
  "foreignObject plano": wrap('<foreignObject width="10" height="10"><body xmlns="http://www.w3.org/1999/xhtml" onload="' + JS + '"/></foreignObject>'),
  "svg:style con @import": wrap('<svg:style xmlns:svg="http://www.w3.org/2000/svg">@import url(https://evil.example/x.css);</svg:style>'),
  "style plano con @import": wrap('<style>@import url(https://evil.example/x.css);</style>'),
  "h:script XHTML": wrap('<h:script xmlns:h="http://www.w3.org/1999/xhtml">' + JS + '</h:script>'),
  "h:iframe XHTML": wrap('<h:iframe xmlns:h="http://www.w3.org/1999/xhtml" src="https://evil.example/"/>'),
  "html:meta refresh": wrap('<html:meta xmlns:html="http://www.w3.org/1999/xhtml" http-equiv="refresh" content="0;url=https://evil.example/"/>'),
  "g/onload (barra como separador)": wrap('<g/onload="' + JS + '"/>'),
  "g con onload": wrap('<g onload="' + JS + '"/>'),
  "ONCLICK en mayúsculas": wrap('<path d="M0 0h10v10z" ONCLICK="' + JS + '"/>'),
  "onload con tab": wrap('<g\tonload\t=\t"' + JS + '"/>'),
  "svg/onload en la raíz": '<svg ' + NS + '/onload="' + JS + '"></svg>',
  "escape CSS \\75rl(": wrap('<path d="M0 0h10v10z" fill="\\75rl(https://evil.example/x)"/>'),
  "escape CSS en style=": wrap('<path d="M0 0h10v10z" style="fill:\\75rl(https://evil.example/x)"/>'),
  "style= simple": wrap('<path d="M0 0h10v10z" style="fill:red"/>'),
  "url() externo en fill": wrap('<path d="M0 0h10v10z" fill="url(https://evil.example/x#a)"/>'),
  "href javascript:": wrap('<use href="javascript:alert(1)"/>'),
  "xlink:href javascript: ofuscado": wrap('<use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="jav&#x61;script:alert(1)"/>'),
  "xlink:href externo": wrap('<use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="https://evil.example/a.svg#x"/>'),
  "href a archivo relativo": wrap('<use href="other.svg#x"/>'),
  "href en <a>": wrap('<a href="https://evil.example/"><path d="M0 0h10v10z"/></a>'),
  "image externa": wrap('<image href="https://evil.example/x.png" width="10" height="10"/>'),
  "image data:svg": wrap('<image href="data:image/svg+xml;base64,PHN2Zy8+" width="10" height="10"/>'),
  "set sobre href": wrap('<a><set attributeName="href" to="javascript:alert(1)"/></a>'),
  "animate": wrap('<path d="M0 0h10v10z"><animate attributeName="fill" values="red;blue" dur="1s"/></path>'),
  "DOCTYPE con ENTITY (XXE)": '<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]>' + wrap('<title>&x;</title>'),
  "entidad personalizada": wrap('<title>&custom;</title>'),
  "comentario que esconde etiquetas": wrap('<!-- <script>x<\/script> --><g/>'),
  "xml-stylesheet": '<?xml-stylesheet href="https://evil.example/x.css"?>' + wrap(''),
  "xml:base": wrap('<g xml:base="https://evil.example/"/>'),
  "xmlns distinto": '<svg xmlns="http://www.w3.org/1999/xhtml" width="1" height="1"><g/></svg>',
  "sin xmlns": '<svg width="1" height="1"><g/></svg>',
  "raíz no svg": '<html xmlns="http://www.w3.org/1999/xhtml"><body onload="' + JS + '"/></html>',
  "dos raíces": wrap('') + wrap(''),
  "contenido tras la raíz": wrap('') + '<script>' + JS + '<\/script>',
  "texto fuera de title": wrap('hola'),
  "atributo repetido": wrap('<g id="a" id="b"/>'),
  "atributo sin comillas": wrap('<g id=a/>'),
  "etiqueta sin cerrar": '<svg ' + NS + '><g></svg>',
  "tag desconocido": wrap('<blink/>'),
  "atributo desconocido": wrap('<g data-x="1"/>'),
  "'<' dentro de un valor": wrap('<g id="a<b"/>'),
  "carácter de control": wrap('<g id="a\u0001b"/>'),
  "SVG gigante": wrap('<path d="' + "M0 0h1".repeat(100000) + '"/>'),
   "bomba de <use> (10^8 nodos, ~1,6 KB)": (() => {
    let s = '<rect id="l0" width="1" height="1"/>';
    for (let i = 1; i <= 8; i++) s += '<g id="l' + i + '">' + ('<use href="#l' + (i - 1) + '"/>').repeat(10) + "</g>";
    return wrap(s + '<use href="#l8"/>');
  })(),
  "bomba de <use> con xlink:href": (() => {
    let s = '<rect id="l0" width="1" height="1"/>';
    for (let i = 1; i <= 8; i++) s += '<g id="l' + i + '">' + ('<use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="#l' + (i - 1) + '"/>').repeat(10) + "</g>";
    return wrap(s + '<use href="#l8"/>');
  })(),
  "use en ciclo (hacia su ancestro)": wrap('<g id="a"><use href="#a"/></g>'),
  "use en ciclo (a través de otro use)": wrap('<g id="a"><use href="#b"/></g><g id="b"><use href="#a"/></g>'),
  "use hacia un id que no existe": wrap('<use href="#no-existe"/>'),
  "id repetido": wrap('<g id="a"/><g id="a"/>'),
  "bomba de mask 6×6 (2,4 KB)": (() => {
    let s = '<mask id="m0"><rect width="10" height="10" fill="white"/></mask>';
    for (let i = 1; i <= 6; i++) s += '<mask id="m' + i + '">' + ('<rect width="10" height="10" fill="white" mask="url(#m' + (i - 1) + ')"/>').repeat(6) + "</mask>";
    return wrap(s + '<rect width="10" height="10" fill="green" mask="url(#m6)"/>');
  })(),
  "bomba de clipPath 6×6": (() => {
    let s = '<clipPath id="m0"><rect width="10" height="10"/></clipPath>';
    for (let i = 1; i <= 6; i++) s += '<clipPath id="m' + i + '">' + ('<rect width="10" height="10" clip-path="url(#m' + (i - 1) + ')"/>').repeat(6) + "</clipPath>";
    return wrap(s + '<rect width="10" height="10" clip-path="url(#m6)"/>');
  })(),
  "bomba lineal de mask (~466 KB)": (() => {
    const inner = '<rect width="10" height="10" fill="white"/>'.repeat(3000);
    const users = '<rect width="10" height="10" fill="green" mask="url(#big)"/>'.repeat(6000);
    return wrap('<mask id="big">' + inner + "</mask>" + users);
  })(),
  "mask en ciclo (a → b → a)": wrap('<mask id="a"><rect width="1" height="1" mask="url(#b)"/></mask><mask id="b"><rect width="1" height="1" mask="url(#a)"/></mask><rect width="1" height="1" mask="url(#a)"/>'),
  "use con href y xlink:href distintos": wrap('<rect id="a" width="1" height="1"/><g id="b"><rect width="1" height="1"/><rect width="1" height="1"/></g><use xmlns:xlink="http://www.w3.org/1999/xlink" href="#a" xlink:href="#b"/>'),
  "bomba de mask 6×6 con url(&quot;#mN&quot;)": (() => {
    let s = '<mask id="m0"><rect width="10" height="10" fill="white"/></mask>';
    for (let i = 1; i <= 6; i++) s += '<mask id="m' + i + '">' + ('<rect width="10" height="10" fill="white" mask="' + 'url(&quot;#m' + (i - 1) + '&quot;)' + '"/>').repeat(6) + "</mask>";
    return wrap(s + '<rect width="10" height="10" fill="green" mask="' + 'url(&quot;#m6&quot;)' + '"/>');
  })(),
  "bomba de mask 6×6 con url(&#34;#mN&#34;)": (() => {
    let s = '<mask id="m0"><rect width="10" height="10" fill="white"/></mask>';
    for (let i = 1; i <= 6; i++) s += '<mask id="m' + i + '">' + ('<rect width="10" height="10" fill="white" mask="' + 'url(&#34;#m' + (i - 1) + '&#34;)' + '"/>').repeat(6) + "</mask>";
    return wrap(s + '<rect width="10" height="10" fill="green" mask="' + 'url(&#34;#m6&#34;)' + '"/>');
  })(),
  "bomba de mask 6×6 con url(&#x22;#mN&#x22;)": (() => {
    let s = '<mask id="m0"><rect width="10" height="10" fill="white"/></mask>';
    for (let i = 1; i <= 6; i++) s += '<mask id="m' + i + '">' + ('<rect width="10" height="10" fill="white" mask="' + 'url(&#x22;#m' + (i - 1) + '&#x22;)' + '"/>').repeat(6) + "</mask>";
    return wrap(s + '<rect width="10" height="10" fill="green" mask="' + 'url(&#x22;#m6&#x22;)' + '"/>');
  })(),
  "bomba de mask 6×6 con url('#mN') comilla simple": (() => {
    let s = '<mask id="m0"><rect width="10" height="10" fill="white"/></mask>';
    for (let i = 1; i <= 6; i++) s += '<mask id="m' + i + '">' + ('<rect width="10" height="10" fill="white" mask="' + "url('#m' + (i - 1) + '')" + '"/>').repeat(6) + "</mask>";
    return wrap(s + '<rect width="10" height="10" fill="green" mask="' + "url('#m6')" + '"/>');
  })(),
  "bomba de mask 6×6 con url(\"#mN\") comilla doble literal": (() => {
    let s = '<mask id="m0"><rect width="10" height="10" fill="white"/></mask>';
    for (let i = 1; i <= 6; i++) s += '<mask id="m' + i + '">' + ('<rect width="10" height="10" fill="white" mask="' + 'url("#m' + (i - 1) + '")' + '"/>').repeat(6) + "</mask>";
    return wrap(s + '<rect width="10" height="10" fill="green" mask="' + 'url("#m6")' + '"/>');
  })(),
  "url(&quot;#id&quot;) en mask": wrap('<mask id="a"><rect width="1" height="1"/></mask><rect width="1" height="1" mask="url(&quot;#a&quot;)"/>'),
  "url('#id') en fill": wrap('<defs><linearGradient id="g"><stop offset="0"/></linearGradient></defs><path d="M0 0h1" fill="url(&apos;#g&apos;)"/>'),
  "url( #id) con espacio": wrap('<mask id="a"><rect width="1" height="1"/></mask><rect width="1" height="1" mask="url( #a)"/>'),
  "url(#id ) con espacio final": wrap('<mask id="a"><rect width="1" height="1"/></mask><rect width="1" height="1" mask="url(#a )"/>'),
  "URL(#id) en mayúsculas": wrap('<mask id="a"><rect width="1" height="1"/></mask><rect width="1" height="1" mask="URL(#a)"/>'),
  "Url(#id) mixto": wrap('<mask id="a"><rect width="1" height="1"/></mask><rect width="1" height="1" mask="Url(#a)"/>'),
  "gradiente con href y xlink:href distintos": wrap('<defs><linearGradient id="g1"/><linearGradient id="g2"/><linearGradient id="g3" xmlns:xlink="http://www.w3.org/1999/xlink" href="#g1" xlink:href="#g2"/></defs><path d="M0 0h1" fill="url(#g3)"/>'),
  "vacío": "",
  "no es XML": "esto no es un svg",
};

export const benign = {
  "mínimo": wrap('<path d="M0 0h10v10z"/>'),
  "con declaración xml y defs/gradiente": '<?xml version="1.0" encoding="UTF-8"?>\n' + wrap('<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><clipPath id="c1"><rect width="10" height="10"/></clipPath></defs><g clip-path="url(#c1)"><path d="M0 0h10v10z" fill="url(#g1)" stroke="#000" stroke-width="2"/></g>'),
  "use interno con xlink": wrap('<defs><path id="p" d="M0 0h5v5z"/></defs><use xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="#p"/>'),
  "title y desc con entidades": wrap('<title>A &amp; B</title><desc>x &lt; y</desc><path d="M0 0h1"/>'),
};
