(function () {
  var filter = document.body.getAttribute("data-filtre");
  var rest = new URLSearchParams(window.location.search);
  rest.delete("filtre");
  rest.delete("filter");
  var extra = rest.toString();
  window.location.replace("/pages/projects.html?filtre=" + encodeURIComponent(filter) + (extra ? "&" + extra : ""));
})();
