document.querySelectorAll("[data-menu-toggle]").forEach((button) => {
  const menuId = button.getAttribute("aria-controls");
  const menu = menuId ? document.getElementById(menuId) : null;

  if (!menu) {
    return;
  }

  const mobileViewport = window.matchMedia("(max-width: 600px)");
  let isOpen = false;

  const updateMenu = () => {
    if (!mobileViewport.matches) {
      isOpen = false;
    }

    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");

    if (mobileViewport.matches && !isOpen) {
      menu.setAttribute("data-menu-fechado", "");
    } else {
      menu.removeAttribute("data-menu-fechado");
    }
  };

  button.addEventListener("click", () => {
    if (mobileViewport.matches) {
      isOpen = !isOpen;
      updateMenu();
    }
  });

  menu.addEventListener("click", (event) => {
    if (mobileViewport.matches && event.target.closest("a")) {
      isOpen = false;
      updateMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      isOpen = false;
      updateMenu();
      button.focus();
    }
  });

  window.addEventListener("resize", updateMenu);
  button.setAttribute("data-menu-initialized", "");
  updateMenu();
});