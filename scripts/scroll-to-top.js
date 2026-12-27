(function () {
  function createScrollToTopButton() {
    var button = document.createElement("button");
    button.id = "scroll-to-top";
    button.className = "scroll-to-top";
    button.type = "button";
    button.setAttribute("data-i18n-title", "ui.backToTop");
    var label = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0 ? "Back to top" : "Retour en haut";
    button.setAttribute("title", label);
    button.setAttribute("aria-label", label);
    button.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M7 14l5-5 5 5z" fill="currentColor"></path>' +
      "</svg>";

    document.body.appendChild(button);
    return button;
  }

  function initScrollToTop() {
    var scrollToTopBtn =
      document.getElementById("scroll-to-top") || createScrollToTopButton();

    if (!scrollToTopBtn || scrollToTopBtn.dataset.scrollToTopReady === "true") {
      return;
    }

    scrollToTopBtn.dataset.scrollToTopReady = "true";

    function updateButtonVisibility() {
      var isVisible =
        document.body.scrollTop > 300 ||
        document.documentElement.scrollTop > 300;

      if (isVisible) {
        scrollToTopBtn.style.display = "flex";
        scrollToTopBtn.style.visibility = "visible";
        scrollToTopBtn.style.pointerEvents = "auto";
        requestAnimationFrame(function () {
          scrollToTopBtn.style.opacity = "1";
        });
      } else {
        scrollToTopBtn.style.opacity = "0";
        scrollToTopBtn.style.pointerEvents = "none";
        window.setTimeout(function () {
          if (
            document.body.scrollTop <= 300 &&
            document.documentElement.scrollTop <= 300
          ) {
            scrollToTopBtn.style.display = "none";
            scrollToTopBtn.style.visibility = "hidden";
          }
        }, 300);
      }
    }

    var flowBadge = null;
    var DOCK_RANGE = 220;

    // Sur les derniers pixels de défilement, le bouton descend sous le filet du pied de page
    // et se centre sur le badge Flow Music (variables lues par la règle .scroll-to-top).
    function alignWithFooter() {
      flowBadge =
        flowBadge ||
        document.querySelector(".footer-flow .flow-logo") ||
        document.querySelector(".footer-flow");
      if (!flowBadge) {
        return;
      }
      var doc = document.documentElement;
      var scrollY = window.pageYOffset || doc.scrollTop || 0;
      var docHeight = Math.max(doc.scrollHeight, document.body.scrollHeight);
      var remaining = docHeight - (scrollY + window.innerHeight);
      var progress = Math.min(1, Math.max(0, 1 - remaining / DOCK_RANGE));
      var rect = flowBadge.getBoundingClientRect();
      var centerFromBottom = docHeight - (rect.top + scrollY + rect.height / 2);
      var size = scrollToTopBtn.offsetHeight || 40;
      scrollToTopBtn.style.setProperty("--stt-t", progress.toFixed(3));
      scrollToTopBtn.style.setProperty("--stt-target", centerFromBottom - size / 2 + "px");
    }

    scrollToTopBtn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });

    window.addEventListener("scroll", updateButtonVisibility, { passive: true });
    window.addEventListener("scroll", alignWithFooter, { passive: true });
    window.addEventListener("resize", alignWithFooter);
    window.addEventListener("load", alignWithFooter);
    updateButtonVisibility();
    alignWithFooter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollToTop);
  } else {
    initScrollToTop();
  }
})();
