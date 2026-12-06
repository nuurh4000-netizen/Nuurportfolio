
// ========================================
// OMNIDEVELOP - PORTFOLIO JAVASCRIPT
// ========================================

// 1. MOBILE MENU
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-icon");
const mobileMenu = document.querySelector(".mobile-menu");

if (menuToggle && mobileMenu) {
    function setMenuOpen(isOpen) {
        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    }

    // Initialize menu as closed
    setMenuOpen(false);

    // Open and close menu
    menuToggle.addEventListener("click", () => {
        const isOpen =
            menuToggle.getAttribute("aria-expanded") === "true";

        setMenuOpen(!isOpen);
    });

    // Close menu after clicking a link
    mobileMenu.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
            setMenuOpen(false);
        }
    });

    // Close menu with Escape key
    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            menuToggle.getAttribute("aria-expanded") === "true"
        ) {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });
}


// 2. DARK MODE / LIGHT MODE
if (themeToggle) {
    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem("portfolio-theme");
    } catch (error) {
        console.warn("Theme preference could not be loaded.");
    }

    const prefersLight =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: light)").matches;

    const useLightTheme =
        savedTheme !== null
            ? savedTheme === "light"
            : prefersLight;

    function setTheme(isLight) {
        document.body.classList.toggle("theme-light", isLight);

        themeToggle.setAttribute("aria-pressed", String(isLight));

        themeToggle.setAttribute(
            "aria-label",
            isLight ? "Switch to dark mode" : "Switch to light mode"
        );

        themeToggle.innerHTML = isLight
            ? '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Dark</span>'
            : '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Light</span>';
    }

    // Apply saved theme
    setTheme(useLightTheme);

    // Change theme when clicked
    themeToggle.addEventListener("click", () => {
        const isLight =
            !document.body.classList.contains("theme-light");

        setTheme(isLight);

        try {
            localStorage.setItem(
                "portfolio-theme",
                isLight ? "light" : "dark"
            );
        } catch (error) {
            console.warn("Theme preference could not be saved.");
        }
    });
}
