(() => {
  const width = document.querySelector("#docs-reading-width");
  const toggle = document.querySelector("[data-focus-toggle]");
  if (!width || !toggle) return;

  try {
    const saved = localStorage.getItem("docs-reading-width");
    if ([...width.options].some(option => option.value === saved)) width.value = saved;
  } catch { /* Use the template width when storage is unavailable. */ }

  const shell = toggle.closest(".docs-shell");
  shell.dataset.readingWidth = width.value;
  width.closest("[data-reading-setting]").hidden = false;
  width.addEventListener("change", () => {
    shell.dataset.readingWidth = width.value;
    try { localStorage.setItem("docs-reading-width", width.value); } catch { /* Keep the choice for this page. */ }
  });

  function setFocusMode(active) {
    shell.classList.toggle("focus-mode", active);
    toggle.setAttribute("aria-pressed", String(active));
    toggle.title = active ? "Exit focus mode" : "Enter focus mode";
  }

  toggle.hidden = false;
  toggle.addEventListener("click", () => setFocusMode(!shell.classList.contains("focus-mode")));
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open]")) return;
    if (!shell.classList.contains("focus-mode")) return;
    setFocusMode(false);
    toggle.focus({ preventScroll: true });
  });
  matchMedia("(max-width: 50rem)").addEventListener("change", event => {
    if (event.matches) setFocusMode(false);
  });
})();
