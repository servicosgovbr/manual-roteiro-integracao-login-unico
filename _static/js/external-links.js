// Abre links externos em nova aba; links internos continuam na mesma aba.
document.addEventListener("DOMContentLoaded", function () {
  var host = window.location.host;
  var links = document.querySelectorAll('a[href^="http"]');
  Array.prototype.forEach.call(links, function (a) {
    var u;
    try { u = new URL(a.href); } catch (e) { return; }
    if (u.host && u.host !== host) {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    }
  });
});
