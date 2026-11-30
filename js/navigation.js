const toggle = document.querySelector(".menu-toggle");
const menu = document.getElementById("mobile-menu");

function isOpen() {
  return Boolean(menu && menu.classList.contains("is-open"));
}

function updateToggleLabel() {
  toggle.setAttribute("aria-label", isOpen() ? "Fermer le menu" : "Ouvrir le menu");
  toggle.setAttribute("aria-expanded", isOpen() ? "true" : "false");
}

function openMenu() {
  // Neutralise un éventuel #mobile-menu résiduel pour éviter que :target ne
  // garde le panneau ouvert indépendamment de l'état piloté ici.
  if (window.location.hash === "#mobile-menu") {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  menu.classList.add("is-open");
  updateToggleLabel();
  const firstLink = menu.querySelector("a");
  if (firstLink) firstLink.focus({ preventScroll: true });
}

function closeMenu(returnFocus) {
  if (!isOpen()) return;
  menu.classList.remove("is-open");
  updateToggleLabel();
  if (returnFocus) toggle.focus({ preventScroll: true });
}

if (toggle && menu) {
  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    if (isOpen()) {
      closeMenu(true);
    } else {
      openMenu();
    }
  });

  menu.addEventListener("click", (event) => {
    const control = event.target.closest("a, button");
    if (!control) return;
    if (control.classList.contains("mobile-menu__close")) {
      closeMenu(true);
      return;
    }
    closeMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      event.stopPropagation();
      closeMenu(true);
    }
  });

  document.addEventListener("click", (event) => {
    if (!isOpen()) return;
    if (menu.contains(event.target) || toggle.contains(event.target)) return;
    closeMenu(false);
  });
}

/* --- Modale « Rejoindre le village » (visible via :target, focus géré ici) --- */

const modal = document.getElementById("village-modal");

if (modal) {
  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let modalTrigger = null;
  let lastFocusedElement = null;

  const isModalOpen = () => modal.classList.contains("is-open");

  function openModal(trigger) {
    if (trigger) modalTrigger = trigger;
    lastFocusedElement = document.activeElement;
    modal.classList.remove("is-closed");
    modal.classList.add("is-open");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("role", "dialog");
    // Empêcher le focus de sortir de la modale
    document.body.style.overflow = "hidden";
    // Attendre le prochain tick pour que le focus soit appliqué après l'animation
    setTimeout(() => focusModal(), 0);
  }

  function visibleFocusableItems() {
    return Array.from(modal.querySelectorAll(FOCUSABLE)).filter(
      (element) =>
        element.tabIndex >= 0 &&
        !element.disabled &&
        element.getAttribute("aria-hidden") !== "true" &&
        (element.offsetWidth > 0 || element.offsetHeight > 0)
    );
  }

  function focusModal() {
    const closeButton = modal.querySelector(".modal__close");
    (closeButton || modal).focus({ preventScroll: true });
  }

  function closeModal(returnFocus) {
    if (!isModalOpen()) return;
    modal.classList.remove("is-open");
    modal.classList.remove("is-closed");
    modal.classList.add("is-closed");
    document.body.style.overflow = "";
    // Nettoie l'URL. Chromium ne reevalue pas :target apres replaceState :
    history.replaceState(null, "", window.location.pathname + window.location.search);
    const trigger = modalTrigger;
    modalTrigger = null;
    if (!returnFocus) return;
    const triggerUsable =
      trigger &&
      trigger.isConnected &&
      trigger.getClientRects().length > 0 &&
      !(menu && menu.contains(trigger) && !isOpen());
    if (triggerUsable) {
      trigger.focus({ preventScroll: true });
      return;
    }
    if (toggle && toggle.getClientRects().length > 0) toggle.focus({ preventScroll: true });
  }

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const opener = target.closest('a[href="#village-modal"]');
    if (opener) {
      openModal(opener);
      // Le lien pose aussi le hash : le focus suit apres la navigation interne.
      window.setTimeout(() => {
        if (isModalOpen()) focusModal();
      }, 0);
      return;
    }

    const closer = target.closest(".modal__close, .modal__backdrop, .modal__actions a");
    if (closer && modal.contains(closer)) {
      event.preventDefault();
      closeModal(true);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isModalOpen()) return;
    event.preventDefault();
    closeModal(true);
  });

  // Maintient le focus clavier dans la boîte de dialogue tant qu'elle est ouverte.
  modal.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !isModalOpen()) return;
    const items = visibleFocusableItems();
    if (items.length === 0) {
      event.preventDefault();
      modal.focus({ preventScroll: true });
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !modal.contains(active)) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      }
      return;
    }
    if (active === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  });

  // Ouverture directe par URL (#village-modal) : etat et focus doivent suivre.
  if (modal.matches(":target")) openModal(null);
  window.setTimeout(() => {
    if (isModalOpen()) focusModal();
  }, 0);

  // Precedent / suivant du navigateur : re-synchronise l'etat de la modale.
  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#village-modal") {
      openModal(null);
      window.setTimeout(() => {
        if (isModalOpen()) focusModal();
      }, 0);
    } else if (isModalOpen()) {
      closeModal(false);
    }
  });
}
