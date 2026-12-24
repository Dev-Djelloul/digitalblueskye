document.addEventListener("DOMContentLoaded", async () => {
  const back = document.querySelector(".detail-back");
  const row = document.querySelector(".detail-eyebrow-row");
  if (!back || !row) return;
  const slug = window.location.pathname.split("/").pop().replace(/\.html$/, "");
  const response = await fetch(back.getAttribute("href"));
  if (!response.ok) return;
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  const slugs = Array.from(page.querySelectorAll("#inspirationGrid .inspiration-card"), (card) => card.dataset.slug);
  const index = slugs.indexOf(slug);
  if (index < 0) return;
  const number = document.createElement("span");
  number.className = "detail-number";
  number.textContent = `${index + 1} / ${slugs.length}`;
  row.appendChild(number);
  const listPage = Math.floor(index / 12) + 1;
  if (listPage > 1) back.href = `${back.getAttribute("href")}?page=${listPage}`;
});
