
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

    const useLightTheme = savedTheme === "light";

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

// 4. SCROLL REVEALS
const revealElements = document.querySelectorAll(
    ".section-heading, .service-card, .about-image, .about-copy, .tool-card, .project-card, .contact-content, .contact-form"
);

if ("IntersectionObserver" in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    revealElements.forEach((element) => {
        element.classList.add("reveal-on-scroll");
        revealObserver.observe(element);
    });
}

// 5. NUUR AI CHAT
// Set window.NUUR_CHAT_API_BASE_URL before this script on hosted frontends.
const DEPLOYED_API_BASE_URL = ""; // Set the Render/Railway API URL before publishing.
const configuredApiBaseUrl =
    typeof window.NUUR_CHAT_API_BASE_URL === "string" &&
    window.NUUR_CHAT_API_BASE_URL.trim()
        ? window.NUUR_CHAT_API_BASE_URL.trim()
        : DEPLOYED_API_BASE_URL;
const API_BASE_URL = configuredApiBaseUrl &&
    !/your[-_\s]*(?:backend|server)(?:[-_\s]*(?:name|url|host))?/i.test(configuredApiBaseUrl)
    ? configuredApiBaseUrl.trim().replace(/\/+$/, "")
    : "";
const aiChatLaunch = document.querySelector("#ai-chat-launch");
const aiChatPanel = document.querySelector("#ai-chat-panel");
const aiChatClose = document.querySelector("#ai-chat-close");
const aiChatForm = document.querySelector("#ai-chat-form");
const aiChatInput = document.querySelector("#ai-chat-input");
const aiChatSend = document.querySelector("#ai-chat-send");
const aiChatMessages = document.querySelector("#ai-chat-messages");
const aiChatNote = document.querySelector("#ai-chat-note");
const aiChatHistory = [];

function appendChatMessage(role, text, label) {
    const message = document.createElement("div");
    message.className = `chat-message ${role}-message`;

    const messageLabel = document.createElement("span");
    messageLabel.className = "chat-message-label";
    messageLabel.textContent = label;

    const messageText = document.createElement("p");
    messageText.textContent = text;

    message.append(messageLabel, messageText);
    aiChatMessages.append(message);
    aiChatMessages.scrollTop = aiChatMessages.scrollHeight;
    return message;
}

function getLocalChatAnswer(message) {
    const question = message.toLowerCase();
    const explicitLanguage = message.match(
        /\b(?:(?:answer|reply|respond|speak|use)(?:\s+to\s+me)?\s+in\s+|in\s+)(english|amharic|afaan oromoo|oromo)\b/i
    )?.[1]?.toLowerCase();
    const isAfaanOromoo = /\b(?:maal(?:i|if|tu|oo)?|eenyu|akkam(?:itti)?|eessa(?:tti)?|yoom|hojii|tajaajil(?:a|i|li)|barnoot(?:a|aaf)|barachuu|barataa|leenjii|naaf|qunnamtii|bilbila|dandeettii|teknooloojii|kaayyoo|bakka|gatii|dhaabbata|hojjetaa|yunivarsiitii|umuri(?:in)?|maqaan)\b/i.test(message);
    const language = explicitLanguage === "english"
        ? "en"
        : explicitLanguage === "amharic"
            ? "am"
            : explicitLanguage === "afaan oromoo" || explicitLanguage === "oromo"
                ? "om"
                : /[\u1200-\u137f]/u.test(message)
                    ? "am"
                    : isAfaanOromoo
                        ? "om"
                        : "en";

    const topicMatchers = [
        ["profile", /\b(who\s+are\s+you|who\s+(?:is|are)\s+(?:nuur|nuruu|mohammednur)|about\s+(?:yourself|you|nuur)|what\s+does\s+(?:nuur|he)\s+do|profile|background|biography|developer|software engineer|full[- ]stack|age|20 years? old|gpa|remedial|freshman|natural science|education|student|study|studies|jigjiga|babile|mabratelli|australia|egypt|origin|remote|international|where\s+(?:is|are)\s+(?:nuur|you))\b|(?:\b(?:eenyu|eessa|bakka|umuri(?:in)?|barataa|yunivarsiitii)\b|ማን|ጂጂጋ|ባቢሌ|የት|ዕድሜ)/i],
        ["skills", /\b(skill|skills|tech stack|technology stack|technologies|tools|programming languages?|html|css|javascript|react|python|node\.js|express|socket\.io|web3forms|chapa|git)\b|c\+\+|dandeettii|teknooloojii|ክህሎቶች|ክህሎት|ቴክኖሎጂ/i],
        ["services", /\b(service|services|offer|offers|hire|hiring|full[- ]stack|web development|react app|ai with python|artificial intelligence|ui\/ux|digital marketing|video editing|content creation|computer skills|english training|what\s+does\s+(?:nuur|he)\s+do)\b|tajaajil(?:a|i|li)|አገልግሎቶች|አገልግሎት/i],
        ["courses", /\b(course|courses|teach|teaching|class|classes|training|learn|learning|enroll|enrollment)\b|barnoot(?:a|aa)|barachuu|leenjii|ኮርሶች|ኮርስ|ትምህርቶች|ትምህርት|ስልጠና|መማር/i],
        ["company", /\b(omnidevelop|upcoming company|e-learning|ed-tech|educational technology|online learning platform|online platform|startup)\b|መጪ ኩባንያ|ኩባንያ|የመማሪያ መድረክ|dhaabbata|startup/i],
        ["content", /\b(orootech|afaan oromoo content|tiktok|telegram|short-form content|coding videos?|tech videos?)\b|qabiyyee|ይዘት|ቲክቶክ|ቴሌግራም/i],
        ["goals", /\b(future goal|career goal|future|goals|cloud security|cybersecurity|cyber security)\b|kaayyoo|gara fuulduraa|የወደፊት|ግብ/i],
        ["taskly", /\b(taskly|to-do-app|to-do app|todo app|todo|to-do|to do)\b/i],
        ["car", /\b(car ecommerce|car e-commerce|car website)\b/i],
        ["coffee", /\b(coffee ecommerce|coffee e-commerce|coffee website)\b/i],
        ["campus", /\b(jju campus connect|campus connect|campus marketplace|modern campus marketplace)\b/i],
        ["projects", /\b(project|projects|portfolio)\b|pirojektii|ፕሮጀክቶች|ፕሮጀክት/i],
        ["contact", /\b(hire|hiring|freelance|client|clients|contact|email|phone|github|quote|pricing)\b|qunnamtii|bilbila|ኢሜይል|ስልክ|አድራሻ|ቅጥር/i]
    ];
    const intents = topicMatchers
        .filter(([, pattern]) => pattern.test(question))
        .map(([intent]) => intent);

    if (intents.includes("company") && intents.includes("courses")) {
        intents.splice(intents.indexOf("courses"), 1);
    }

    if (
        intents.some((intent) => ["taskly", "car", "coffee", "campus"].includes(intent)) &&
        intents.includes("projects")
    ) {
        intents.splice(intents.indexOf("projects"), 1);
    }

    if (!intents.length && (/^(hi|hello|hey|good morning|good afternoon)\b/.test(question.trim()) || /ሰላም|akkam/i.test(question))) {
        intents.push("greeting");
    }

    if (!intents.length) {
        intents.push("default");
    }

    const answers = {
        en: {
            profile: "Mohammednur Hassen, also known as Nuur or Nuruu, is a 20-year-old Software Engineering undergraduate at Jigjiga University, a Full-Stack & AI Developer, and a freelance remote developer. He completed remedial and Freshman Natural Science with a 3.00 GPA. He is also the founder of the upcoming OmniDevelop platform. He is originally from the Mabratelli neighborhood in Babile, Ethiopia, and is currently based in Jigjiga. He works with international clients, including clients in Australia and Egypt.",
            skills: "Nuur’s skills and tools include HTML, CSS, JavaScript, React, Node.js with Express and Socket.io, Python, C++, Git, GitHub, Web3Forms, and Chapa payment gateway integration.",
            services: "Nuur offers Full-Stack Web Development, React App Development, Artificial Intelligence with Python, UI/UX Design, Digital Marketing, Content Creation, Video Editing, Basic Computer Skills, and English training. Email nuurh4000@gmail.com for a custom quote.",
            courses: "OmniDevelop is planned to offer training in Full-Stack Web Development, React App Development, Artificial Intelligence with Python, Digital Marketing, Content Creation, Video Editing, Basic Computer Skills, and English. Course schedules, fees, and enrollment details are not confirmed; email nuurh4000@gmail.com or use the Contact form for updates.",
            company: "Nuur is the founder of OmniDevelop, an upcoming educational technology startup and online e-learning platform. Its planned training areas include Full-Stack Web Development, React, AI with Python, Digital Marketing, Content Creation, Video Editing, Basic Computer Skills, and English. It is not announced as open, and no launch date, fees, or schedule are confirmed. Contact nuurh4000@gmail.com or use the Contact form for updates.",
            content: "Nuur creates short-form educational coding, AI, and technology content in Afaan Oromoo for TikTok and Telegram under Orootech / OmniDevelop.",
            goals: "Nuur’s future career goal is to work in cloud security or cybersecurity engineering while growing OmniDevelop.",
            taskly: "Taskly / TO-DO-APP is Nuur’s task-list project. Live demo: https://nuurh4000-netizen.github.io/TO-DO-APP/ ; code: https://github.com/nuurh4000-netizen/TO-DO-APP.",
            car: "Car Ecommerce Website is a preview-only project; no live demo is listed. Code/profile: https://github.com/nuurh4000-netizen.",
            coffee: "Coffee Ecommerce Website is a preview-only project; no live demo is listed. Code/profile: https://github.com/nuurh4000-netizen.",
            campus: "JJU Campus Connect / Modern Campus Marketplace is a preview-only project; no live demo is listed. Code/profile: https://github.com/nuurh4000-netizen.",
            projects: "Nuur’s projects include Taskly / TO-DO-APP (live demo: https://nuurh4000-netizen.github.io/TO-DO-APP/ ; code: https://github.com/nuurh4000-netizen/TO-DO-APP), Car Ecommerce Website, Coffee Ecommerce Website, and JJU Campus Connect / Modern Campus Marketplace. The last three are preview-only; their code/profile is https://github.com/nuurh4000-netizen.",
            contact: "Nuur is a freelance remote developer who works with clients internationally, including in Australia and Egypt. Email nuurh4000@gmail.com, call +251994348081, or visit https://github.com/nuurh4000-netizen. You can also use the portfolio Contact form for quotes or enrollment updates.",
            greeting: "Hello! I can answer questions about Nuur’s background, skills, services, courses, projects, Orootech, and the upcoming OmniDevelop platform. What would you like to know?",
            default: "I can help with Nuur’s profile, technology stack, services, courses, projects, contact details, Orootech, and OmniDevelop. For unconfirmed details or custom quotes, email nuurh4000@gmail.com or use the Contact form."
        },
        om: {
            profile: "Mohammednur Hassen, Nuur ykn Nuruu jedhamuunis beekama; umuriin isaa waggaa 20 dha. Barataa undergraduate Injinariingii Sooftiweerii Yunivarsiitii Jigjigaati, Full-Stack & AI Developer fi developer freelance kan fageenya irraa hojjetu dha. Barnoota remedial fi Freshman Natural Science GPA 3.00'n xumure. Akkasumas hundeessaa platform OmniDevelop yeroo dhiyootti dhufuuti. Dhalootaan naannoo Mabratelli, Babile, Itoophiyaa irraa; amma Jigjiga keessa jira. Australia fi Egypt dabalatee maamiltoota idil-addunyaa waliin hojjetaa jira.",
            skills: "Dandeettii fi meeshaaleen Nuur: HTML, CSS, JavaScript, React, Node.js (Express fi Socket.io), Python, C++, Git, GitHub, Web3Forms, fi walitti hidhamiinsa kaffaltii Chapa.",
            services: "Nuur tajaajila Full-Stack Web Development, React App Development, Artificial Intelligence with Python, UI/UX Design, Digital Marketing, Content Creation, Video Editing, Basic Computer Skills, fi leenjii English ni kenna. Gatii hojii addaa gaafachuuf nuurh4000@gmail.com irratti barreessi.",
            courses: "OmniDevelop keessatti barnoonni Full-Stack Web Development, React App Development, Artificial Intelligence with Python, Digital Marketing, Content Creation, Video Editing, Basic Computer Skills, fi English ni karoorfamu. Sagantaan, kaffaltiin, fi galmeen barattootaa hin mirkanoofne; odeeffannoo haaraa argachuuf nuurh4000@gmail.com irratti barreessi ykn Contact form fayyadami.",
            company: "Nuur hundeessaa OmniDevelop ti; dhaabbatni teknooloojii barnootaa fi platform e-learning kun yeroo dhiyootti jalqabuuf karoorfame dha. Barnoonni karoorfaman Full-Stack Web Development, React, AI with Python, Digital Marketing, Content Creation, Video Editing, Basic Computer Skills, fi English dabalatu. Amma banaa miti; guyyaan jalqabaa, kaffaltiin fi sagantaan hin mirkanoofne. Odeeffannoo haaraaf nuurh4000@gmail.com irratti barreessi ykn Contact form fayyadami.",
            content: "Nuur qabiyyee barnootaa gabaabaa waa’ee coding, AI fi teknooloojii Afaan Oromootiin TikTok fi Telegram irratti Orootech / OmniDevelop jalatti uuma.",
            goals: "Kaayyoon hojii gara fuulduraa Nuur cloud security ykn cybersecurity engineering irratti hojjechuu fi OmniDevelop guddisuu dha.",
            taskly: "Taskly / TO-DO-APP pirojektii hojii tarreessuu Nuur ti. Live demo: https://nuurh4000-netizen.github.io/TO-DO-APP/ ; code: https://github.com/nuurh4000-netizen/TO-DO-APP.",
            car: "Car Ecommerce Website pirojektii agarsiisa qofa dha; live demo hin jiru. Code/profile: https://github.com/nuurh4000-netizen.",
            coffee: "Coffee Ecommerce Website pirojektii agarsiisa qofa dha; live demo hin jiru. Code/profile: https://github.com/nuurh4000-netizen.",
            campus: "JJU Campus Connect / Modern Campus Marketplace pirojektii agarsiisa qofa dha; live demo hin jiru. Code/profile: https://github.com/nuurh4000-netizen.",
            projects: "Pirojektoonni Nuur Taskly / TO-DO-APP (live demo: https://nuurh4000-netizen.github.io/TO-DO-APP/ ; code: https://github.com/nuurh4000-netizen/TO-DO-APP), Car Ecommerce Website, Coffee Ecommerce Website, fi JJU Campus Connect / Modern Campus Marketplace dha. Sadeen dhumaa agarsiisa qofa; code/profile: https://github.com/nuurh4000-netizen.",
            contact: "Nuur developer freelance remote dha; Australia fi Egypt dabalatee maamiltoota idil-addunyaa waliin hojjetaa jira. Email: nuurh4000@gmail.com; bilbila: +251994348081; GitHub: https://github.com/nuurh4000-netizen. Gatii hojii ykn odeeffannoo galmee barnootaaf Contact form fayyadami.",
            greeting: "Akkam! Waa’ee seenaa Nuur, dandeettii, tajaajila, barnoota, pirojektoota, Orootech fi OmniDevelop si gargaaruu nan danda’a. Maal beekuu barbaadda?",
            default: "Waa’ee Nuur, dandeettii, tajaajila, barnoota, pirojektoota, Orootech fi OmniDevelop si gargaaruu nan danda’a. Odeeffannoo hin mirkanoofne ykn gatii hojii addaa gaafachuuf nuurh4000@gmail.com irratti barreessi ykn Contact form fayyadami."
        },
        am: {
            profile: "ሞሐመድኑር ሀሰን (ኑር ወይም ኑሩ) የ20 ዓመት ወጣት፣ በጂጂጋ ዩኒቨርሲቲ የሶፍትዌር ኢንጂነሪንግ ተማሪ፣ Full-Stack & AI Developer እና የርቀት ፍሪላንስ ገንቢ ነው። Remedial እና Freshman Natural Science በ3.00 GPA አጠናቋል። የመጪው OmniDevelop መድረክ መስራችም ነው። መነሻው በኢትዮጵያ ባቢሌ የማብራተሊ ሰፈር ሲሆን አሁን ጂጂጋ ይኖራል። ከአውስትራሊያና ከግብፅ ደንበኞችን ጨምሮ ከዓለም አቀፍ ደንበኞች ጋር ይሰራል።",
            skills: "የኑር ክህሎቶችና ቴክኖሎጂዎች HTML፣ CSS፣ JavaScript፣ React፣ Node.js (Express እና Socket.io)፣ Python፣ C++፣ Git፣ GitHub፣ Web3Forms እና የChapa ክፍያ ማገናኛን ያካትታሉ።",
            services: "ኑር Full-Stack Web Development፣ React App Development፣ Artificial Intelligence with Python፣ UI/UX Design፣ Digital Marketing፣ Content Creation፣ Video Editing፣ Basic Computer Skills እና English ስልጠና ይሰጣል። የግል የዋጋ ጥያቄ ለማቅረብ nuurh4000@gmail.com ይጻፉ።",
            courses: "OmniDevelop በFull-Stack Web Development፣ React App Development፣ Artificial Intelligence with Python፣ Digital Marketing፣ Content Creation፣ Video Editing፣ Basic Computer Skills እና English ስልጠናዎችን ለማቅረብ እያቀደ ነው። የኮርስ መርሃ ግብር፣ ክፍያ እና ምዝገባ ገና አልተረጋገጡም፤ ለዝማኔ nuurh4000@gmail.com ይጻፉ ወይም Contact form ይጠቀሙ።",
            company: "ኑር የOmniDevelop መስራች ነው፤ OmniDevelop መጪ የትምህርት ቴክኖሎጂ ጀማሪ ድርጅት እና የኢ-ለርኒንግ መድረክ ነው። በFull-Stack Web Development፣ React፣ AI with Python፣ Digital Marketing፣ Content Creation፣ Video Editing፣ Basic Computer Skills እና English ስልጠና ለመስጠት ታቅዷል። ገና አልተከፈተም፤ የመክፈቻ ቀን፣ ክፍያ ወይም የኮርስ መርሃ ግብር አልተረጋገጠም። ለዝማኔ nuurh4000@gmail.com ይጻፉ ወይም Contact form ይጠቀሙ።",
            content: "ኑር በOrootech / OmniDevelop ስም ስለ coding፣ AI እና ቴክኖሎጂ በአፋን ኦሮሞ አጭር የትምህርት ይዘቶችን በTikTok እና Telegram ያዘጋጃል።",
            goals: "የኑር የወደፊት የሙያ ግብ በCloud Security ወይም Cybersecurity Engineering መስራት እና OmniDevelopን ማሳደግ ነው።",
            taskly: "Taskly / TO-DO-APP የኑር የተግባር ዝርዝር ፕሮጀክት ነው። Live demo: https://nuurh4000-netizen.github.io/TO-DO-APP/ ; code: https://github.com/nuurh4000-netizen/TO-DO-APP.",
            car: "Car Ecommerce Website ቅድመ እይታ ብቻ ያለው ፕሮጀክት ነው፤ live demo አልተዘረዘረም። Code/profile: https://github.com/nuurh4000-netizen.",
            coffee: "Coffee Ecommerce Website ቅድመ እይታ ብቻ ያለው ፕሮጀክት ነው፤ live demo አልተዘረዘረም። Code/profile: https://github.com/nuurh4000-netizen.",
            campus: "JJU Campus Connect / Modern Campus Marketplace ቅድመ እይታ ብቻ ያለው ፕሮጀክት ነው፤ live demo አልተዘረዘረም። Code/profile: https://github.com/nuurh4000-netizen.",
            projects: "የኑር ፕሮጀክቶች Taskly / TO-DO-APP (live demo: https://nuurh4000-netizen.github.io/TO-DO-APP/ ; code: https://github.com/nuurh4000-netizen/TO-DO-APP)፣ Car Ecommerce Website፣ Coffee Ecommerce Website እና JJU Campus Connect / Modern Campus Marketplace ናቸው። የመጨረሻዎቹ ሶስቱ ቅድመ እይታ ብቻ ናቸው፤ code/profile: https://github.com/nuurh4000-netizen.",
            contact: "ኑር ከአውስትራሊያና ከግብፅ ደንበኞችን ጨምሮ ከዓለም አቀፍ ደንበኞች ጋር በርቀት የሚሰራ ፍሪላንስ ገንቢ ነው። Email: nuurh4000@gmail.com፤ ስልክ: +251994348081፤ GitHub: https://github.com/nuurh4000-netizen። ለዋጋ ወይም ለምዝገባ ዝማኔ Contact form ይጠቀሙ።",
            greeting: "ሰላም! ስለ ኑር የግል ታሪክ፣ ክህሎቶች፣ አገልግሎቶች፣ ኮርሶች፣ ፕሮጀክቶች፣ Orootech እና መጪው OmniDevelop መረጃ ልሰጥ እችላለሁ። ምን ማወቅ ይፈልጋሉ?",
            default: "ስለ ኑር፣ ክህሎቶቹ፣ አገልግሎቶቹ፣ ኮርሶቹ፣ ፕሮጀክቶቹ፣ Orootech እና OmniDevelop መረጃ ልሰጥ እችላለሁ። ያልተረጋገጠ መረጃ ወይም የግል ዋጋ ለመጠየቅ nuurh4000@gmail.com ይጻፉ ወይም Contact form ይጠቀሙ።"
        }
    };

    return intents.map((intent) => answers[language][intent]).join("\n\n");
}

class ChatRequestError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ChatRequestError";
        this.status = status;
    }
}

class ChatApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ChatApiError";
        this.status = status;
    }
}

class ChatConnectionError extends Error {
    constructor(message) {
        super(message);
        this.name = "ChatConnectionError";
    }
}

async function requestAIReply(message, history) {
    if (!API_BASE_URL) {
        return { reply: getLocalChatAnswer(message), mode: "local" };
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
        let response;
        try {
            response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message, history }),
                signal: controller.signal
            });
        } catch (error) {
            const reason = error?.name === "AbortError"
                ? `The request to ${API_BASE_URL} timed out.`
                : `fetch() failed for ${API_BASE_URL}: ${error instanceof Error ? error.message : "network error"}.`;
            throw new ChatConnectionError(
                `${reason} Check that the backend is running and this page origin is allowed by CORS.`
            );
        }

        const result = await response.json().catch(() => ({}));
        const errorMessage =
            typeof result.error === "string" ? result.error : response.statusText;

        if (response.status === 429 || response.status === 400) {
            throw new ChatRequestError(
                errorMessage || "Please check your question and try again.",
                response.status
            );
        }

        if (!response.ok) {
            throw new ChatApiError(
                errorMessage || `Chat API returned HTTP ${response.status}.`,
                response.status
            );
        }

        if (typeof result.reply !== "string" || !result.reply.trim()) {
            throw new Error("Chat API returned an invalid answer.");
        }

        const mode = result.mode === "ai" || result.source === "ai" ? "ai" : null;
        if (!mode) {
            throw new Error("Chat API response did not confirm an AI answer.");
        }

        return { reply: result.reply.trim(), mode };
    } finally {
        window.clearTimeout(timeoutId);
    }
}

if (
    aiChatLaunch &&
    aiChatPanel &&
    aiChatClose &&
    aiChatForm &&
    aiChatInput &&
    aiChatSend &&
    aiChatMessages
) {
    function setChatOpen(isOpen) {
        aiChatPanel.hidden = !isOpen;
        aiChatLaunch.setAttribute("aria-expanded", String(isOpen));
        if (isOpen) aiChatInput.focus();
    }

    aiChatLaunch.addEventListener("click", () => {
        setChatOpen(aiChatPanel.hidden);
    });

    aiChatClose.addEventListener("click", () => {
        setChatOpen(false);
        aiChatLaunch.focus();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !aiChatPanel.hidden) {
            setChatOpen(false);
            aiChatLaunch.focus();
        }
    });

    aiChatMessages.addEventListener("click", (event) => {
        const suggestion = event.target.closest("[data-chat-question]");
        if (!suggestion) return;

        aiChatInput.value = suggestion.dataset.chatQuestion;
        aiChatForm.requestSubmit();
    });

    aiChatForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const message = aiChatInput.value.trim();
        if (!message) return;

        const history = aiChatHistory.slice(-10).map((turn) => ({
            role: turn.role,
            text: turn.text.slice(-1200)
        }));

        appendChatMessage("user", message, "YOU");
        aiChatHistory.push({ role: "user", text: message });
        aiChatInput.value = "";
        aiChatInput.disabled = true;
        aiChatSend.disabled = true;

        const thinkingMessage = appendChatMessage(
            "assistant",
            "Thinking…",
            "NUUR AI"
        );

        try {
            const result = await requestAIReply(message, history);
            thinkingMessage.remove();
            appendChatMessage("assistant", result.reply, "NUUR AI");
            aiChatHistory.push({ role: "assistant", text: result.reply });
            if (aiChatNote) {
                aiChatNote.textContent = result.mode === "local"
                    ? "Answered using Nuur’s local portfolio knowledge."
                    : "AI answers are grounded in the portfolio information.";
            }
        } catch (error) {
            thinkingMessage.remove();

            if (error instanceof ChatRequestError) {
                appendChatMessage("assistant", error.message, "NOTICE");
                if (aiChatNote) {
                    aiChatNote.textContent = `Request failed (${error.status}): ${error.message}`;
                }
            } else if (error instanceof ChatApiError) {
                const connectionHint = `Chat API returned HTTP ${error.status}: ${error.message}`;
                console.warn("Nuur AI API error:", connectionHint);
                appendChatMessage("assistant", error.message, "NOTICE");
                if (aiChatNote) {
                    aiChatNote.textContent = connectionHint;
                }
            } else if (error instanceof ChatConnectionError) {
                console.warn("Nuur AI connection issue:", error.message);
                const reply = getLocalChatAnswer(message);
                appendChatMessage("assistant", reply, "OFFLINE FAQ");
                aiChatHistory.push({ role: "assistant", text: reply });
                if (aiChatNote) {
                    aiChatNote.textContent = `${error.message} Showing a local FAQ answer.`;
                }
            } else {
                const errorMessage = error.message || "The AI response could not be processed.";
                console.error("Nuur AI response error:", errorMessage);
                appendChatMessage("assistant", errorMessage, "NOTICE");
                if (aiChatNote) {
                    aiChatNote.textContent = errorMessage;
                }
            }
        } finally {
            aiChatInput.disabled = false;
            aiChatSend.disabled = false;
            aiChatInput.focus();
        }
    });
}
