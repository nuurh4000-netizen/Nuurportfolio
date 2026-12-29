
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

    window.addEventListener("resize", () => {
        if (
            window.innerWidth > 900 &&
            menuToggle.getAttribute("aria-expanded") === "true"
        ) {
            setMenuOpen(false);
        }
    });
}


// 2. DARK MODE / LIGHT MODE
if (themeToggle) {
    const themeIcon = themeToggle.querySelector("i");
    const themeLabel = themeToggle.querySelector("span");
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

        if (themeIcon) {
            themeIcon.classList.toggle("fa-moon", isLight);
            themeIcon.classList.toggle("fa-sun", !isLight);
        }

        if (themeLabel) {
            themeLabel.textContent = isLight ? "Dark" : "Light";
        }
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

// 3. WEB3FORMS SUBMISSION FEEDBACK
const contactForm = document.querySelector("#form");

if (contactForm) {
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const formStatus = contactForm.querySelector(".form-status");

    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!submitButton) {
            console.error("Contact form submit button was not found.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        if (formStatus) formStatus.textContent = "Sending...";

        try {
            const response = await fetch(contactForm.action, {
                method: contactForm.method,
                body: new FormData(contactForm),
                headers: { Accept: "application/json" }
            });
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Web3Forms submission failed.");
            }

            submitButton.textContent = "Sent!";
            if (formStatus) formStatus.textContent = "Sent!";
        } catch (error) {
            console.error("Contact form submission failed:", error);
            submitButton.textContent = "Try Again";
            if (formStatus) formStatus.textContent = "Try Again";
        } finally {
            submitButton.disabled = false;
        }
    });
}
