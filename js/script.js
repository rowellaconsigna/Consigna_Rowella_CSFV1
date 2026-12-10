document.body.classList.add("loading");


// HELPER FUNCTIONS

function getElement(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

function safeUrl(value, fallback = "#") {
    const url = String(value ?? "").trim();

    if (!url) return fallback;

    if (
        url.startsWith("https://") ||
        url.startsWith("http://") ||
        url.startsWith("mailto:") ||
        url.startsWith("tel:") ||
        url.startsWith("#") ||
        url.startsWith("images/") ||
        url.startsWith("./") ||
        url.startsWith("../")
    ) {
        return url;
    }

    return fallback;
}


// PRELOADER

const preloader = getElement("preloader");

function hidePreloader() {
    if (preloader) {
        preloader.classList.add("hidden");
    }

    document.body.classList.remove("loading");
}

window.addEventListener("load", function () {
    setTimeout(hidePreloader, 500);
});

setTimeout(hidePreloader, 3000);

// JSON LOADING AND DYNAMIC CONTENT

const loadingMessage = getElement("loadingMessage");
const errorMessage = getElement("errorMessage");

let portfolioData = null;

async function loadPortfolio() {
    try {
        if (loadingMessage) {
            loadingMessage.hidden = false;
        }

        if (errorMessage) {
            errorMessage.hidden = true;
        }

        const response = await fetch("data/portfolio.json");

        if (!response.ok) {
            throw new Error("Unable to load portfolio.json.");
        }

        const data = await response.json();

        // Basic JSON structure validation
        if (!data || !data.personalInfo) {
            throw new Error("Portfolio data is missing personal information.");
        }

        portfolioData = data;

        renderPortfolio(portfolioData);

        if (loadingMessage) {
            loadingMessage.hidden = true;
        }

        initializeDynamicInteractions();

    } catch (error) {
        console.error("Portfolio loading error:", error);

        if (loadingMessage) {
            loadingMessage.hidden = true;
        }

        if (errorMessage) {
            errorMessage.hidden = false;
        }
    }
}


// RENDER ALL PORTFOLIO CONTENT

function renderPortfolio(data) {
    renderPersonalInfo(data.personalInfo);
    renderSocialLinks(data.socialLinks);
    renderSkills(data.skills);
    renderSoftSkills(data.softSkills);
    renderProjects(data.projects);
    renderEducation(data.education);
    renderContact(data.personalInfo, data.socialLinks);
    renderFooter(data.personalInfo);
    renderSkillsMarquee(data.skills);
}


// RENDER SOFT SKILLS

function renderSoftSkills(softSkills) {
    const container = getElement("softSkillsTags");

    if (!container || !Array.isArray(softSkills)) {
        return;
    }

    container.innerHTML = softSkills.map(function (skill) {
        return `<span>${escapeHTML(skill)}</span>`;
    }).join("");
}


// RENDER SKILLS MARQUEE

function renderSkillsMarquee(skills) {
    const container = getElement("skillsMarquee");

    if (!container || !Array.isArray(skills)) {
        return;
    }

    const allSkills = skills.flatMap(function (category) {
        return Array.isArray(category.items) ? category.items : [];
    });

    if (allSkills.length === 0) {
        container.innerHTML = "";
        return;
    }

    // Duplicate the list for continuous scrolling
    const marqueeItems = [...allSkills, ...allSkills];

    container.innerHTML = marqueeItems.map(function (skill, index) {
        const separator = index < marqueeItems.length - 1
            ? '<span class="marquee-separator">✦</span>'
            : "";

        return `
            <span>${escapeHTML(skill)}</span>
            ${separator}
        `;
    }).join("");
}


// PERSONAL INFORMATION

function renderPersonalInfo(personalInfo) {
    if (!personalInfo) return;

    const heroName = getElement("heroName");
    const heroTagline = getElement("heroTagline");
    const heroIntro = getElement("heroIntro");
    const heroWelcome = getElement("heroWelcome");
    const aboutDescription = getElement("aboutDescription");
    const aboutHeading = getElement("aboutHeading");
    const profileImage = getElement("profileImage");

    if (heroName) {
        heroName.textContent = personalInfo.name || "";
    }

    if (heroTagline) {
        heroTagline.textContent = personalInfo.tagline || "";
    }

    if (heroIntro) {
        heroIntro.textContent = personalInfo.heroIntro || "";
    }

    if (heroWelcome) {
        heroWelcome.textContent = personalInfo.heroWelcome || "";
    }

    if (aboutDescription) {
        aboutDescription.textContent = personalInfo.about || "";
    }

    if (aboutHeading) {
        aboutHeading.textContent = personalInfo.aboutHeading || "";
    }

    if (profileImage && personalInfo.profileImage) {
        profileImage.src = safeUrl(personalInfo.profileImage, "");
        profileImage.alt =
            "Profile photo of " + (personalInfo.name || "portfolio owner");
    }

    const aboutInfo = getElement("aboutInfo");

    if (aboutInfo) {
        aboutInfo.innerHTML = `
            <li>
                <span>Name</span>
                ${escapeHTML(personalInfo.name)}
            </li>

            <li>
                <span>Nickname</span>
                ${escapeHTML(personalInfo.nickname)}
            </li>

            <li>
                <span>Role</span>
                ${escapeHTML(personalInfo.role)}
            </li>

            <li>
                <span>Email</span>
                ${escapeHTML(personalInfo.email)}
            </li>
        `;
    }

    // Use typing roles from portfolio.json
    startTypingAnimation(personalInfo.typingRoles);
}


// TYPING ANIMATION

const typingText = getElement("typingText");

let typingTimer;

function startTypingAnimation(roles) {
    if (!typingText || !Array.isArray(roles) || roles.length === 0) {
        return;
    }

    const words = roles.filter(function (word) {
        return typeof word === "string" && word.trim() !== "";
    });

    if (words.length === 0) return;

    let wordIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    clearTimeout(typingTimer);

    function typeEffect() {
        const currentWord = words[wordIndex];

        if (!deleting) {
            characterIndex++;
        } else {
            characterIndex--;
        }

        typingText.textContent = currentWord.substring(0, characterIndex);

        let speed = deleting ? 50 : 100;

        if (!deleting && characterIndex === currentWord.length) {
            deleting = true;
            speed = 1600;

        } else if (deleting && characterIndex === 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            speed = 400;
        }

        typingTimer = setTimeout(typeEffect, speed);
    }

    typeEffect();
}



// SOCIAL LINKS

function renderSocialLinks(socialLinks) {
    const heroSocialLinks = getElement("heroSocialLinks");

    if (!heroSocialLinks) return;

    if (!Array.isArray(socialLinks)) {
        heroSocialLinks.innerHTML = "";
        return;
    }

    heroSocialLinks.innerHTML = socialLinks.map(function (social) {
        const url = safeUrl(social.url);

        return `
            <a
                href="${escapeHTML(url)}"
                target="_blank"
                rel="noopener noreferrer"
            >
                ${escapeHTML(social.platform)}
            </a>
        `;
    }).join("");
}


// SKILLS

function renderSkills(skills) {
    const skillsGrid = getElement("skillsGrid");

    if (!skillsGrid) return;

    if (!Array.isArray(skills)) {
        skillsGrid.innerHTML = "";
        return;
    }

    skillsGrid.innerHTML = skills.map(function (skill, index) {
        const icons = ["01", "02", "03", "04", "05"];

        const items = (Array.isArray(skill.items) ? skill.items : [])
            .map(function (item) {
                return `<span>${escapeHTML(item)}</span>`;
            })
            .join("");

        return `
            <article
                class="skill-card reveal"
                data-delay="${(index % 3) + 1}"
            >
                <div class="skill-icon">
                    ${icons[index % icons.length]}
                </div>

                <h3>${escapeHTML(skill.category)}</h3>

                <div class="tags">
                    ${items}
                </div>
            </article>
        `;
    }).join("");
}


// PROJECT CATEGORY

function getProjectCategory(project) {
    const technologies = (
        Array.isArray(project.technologies) ? project.technologies : []
    ).map(function (technology) {
        return String(technology).toLowerCase();
    });

    const systemKeywords = [
        "php",
        "mysql",
        "java",
        "nestjs",
        "prisma",
        "postgresql",
        "jwt",
        "backend api",
        "role-based access control",
        "api",
        "database"
    ];

    const designKeywords = [
        "figma",
        "canva",
        "ui/ux",
        "graphic design"
    ];

    if (technologies.some(function (technology) {
        return systemKeywords.some(function (keyword) {
            return technology.includes(keyword);
        });
    })) {
        return "system";
    }

    if (technologies.some(function (technology) {
        return designKeywords.some(function (keyword) {
            return technology.includes(keyword);
        });
    })) {
        return "design";
    }

    return "web";
}



// PROJECTS


function renderProjects(projects) {
    const projectsGrid = getElement("projectsGrid");

    if (!projectsGrid) return;

    if (!Array.isArray(projects)) {
        projectsGrid.innerHTML = "";
        return;
    }

    projectsGrid.innerHTML = projects.map(function (project, index) {
        const technologies = (
            Array.isArray(project.technologies) ? project.technologies : []
        ).map(function (technology) {
            return `<span>${escapeHTML(technology)}</span>`;
        }).join("");

        const category = getProjectCategory(project);

        const projectImage = safeUrl(project.image, "");
        const projectLink = safeUrl(project.link, "#");

        // Do not display a fake link when the URL is still "#"
        const projectLinkHTML = projectLink !== "#"
            ? `
                <a
                    href="${escapeHTML(projectLink)}"
                    class="icon-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View ${escapeHTML(project.title)}"
                >
                    ↗
                </a>
            `
            : "";

        return `
            <article
                class="project-card reveal"
                data-category="${category}"
                data-delay="${(index % 3) + 1}"
            >

                <div class="project-image">
                    <img
                        src="${escapeHTML(projectImage)}"
                        alt="${escapeHTML(project.title)} project preview"
                        loading="lazy"
                    >

                    <div class="project-overlay">
                        ${projectLinkHTML}
                    </div>
                </div>

                <div class="project-body">
                    <span class="project-category">
                        ${escapeHTML(category)}
                    </span>

                    <h3>${escapeHTML(project.title)}</h3>

                    <p>${escapeHTML(project.description)}</p>

                    <div class="project-tags">
                        ${technologies}
                    </div>
                </div>

            </article>
        `;
    }).join("");
}



// EDUCATION

function renderEducation(education) {
    const educationTimeline = getElement("educationTimeline");

    if (!educationTimeline) return;

    if (!Array.isArray(education)) {
        educationTimeline.innerHTML = "";
        return;
    }

    educationTimeline.innerHTML = education.map(function (item, index) {
        return `
            <article
                class="timeline-item reveal"
                data-delay="${(index % 2) + 1}"
            >

                <div class="timeline-dot"></div>

                <div class="timeline-card">
                    <span class="timeline-date">
                        ${escapeHTML(item.period)}
                    </span>

                    <h3>${escapeHTML(item.degree)}</h3>

                    <h4>${escapeHTML(item.school)}</h4>

                    <p>${escapeHTML(item.status)}</p>

                    <p>${escapeHTML(item.description || "")}</p>
                </div>

            </article>
        `;
    }).join("");
}



// CONTACT INFORMATION

function renderContact(personalInfo, socialLinks) {
    const contactInfo = getElement("contactInfo");

    if (!contactInfo) return;

    let contactHTML = "";

    if (personalInfo && personalInfo.email) {
        contactHTML += `
            <a
                class="contact-card"
                href="mailto:${escapeHTML(personalInfo.email)}"
            >

                <div class="contact-icon">@</div>

                <div>
                    <small>Email Address</small>
                    <strong>${escapeHTML(personalInfo.email)}</strong>
                </div>

            </a>
        `;
    }

    if (Array.isArray(socialLinks)) {
        socialLinks.forEach(function (social) {
            const url = safeUrl(social.url);

            contactHTML += `
                <a
                    class="contact-card"
                    href="${escapeHTML(url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                >

                    <div class="contact-icon">↗</div>

                    <div>
                        <small>${escapeHTML(social.platform)}</small>
                        <strong>
                            Visit my ${escapeHTML(social.platform)} profile
                        </strong>
                    </div>

                </a>
            `;
        });
    }

    contactInfo.innerHTML = contactHTML;
}


// FOOTER

function renderFooter(personalInfo) {
    const year = getElement("year");
    const footerName = getElement("footerName");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    if (footerName && personalInfo) {
        footerName.textContent = personalInfo.name || "";
    }
}


// MOBILE NAVIGATION

const menuToggle = getElement("menuToggle");
const navLinks = getElement("navLinks");

function closeMenu() {
    if (!navLinks || !menuToggle) return;

    navLinks.classList.remove("show");
    menuToggle.classList.remove("open");

    menuToggle.setAttribute("aria-expanded", "false");
}

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function (event) {
        event.stopPropagation();

        const isOpen = navLinks.classList.toggle("show");

        menuToggle.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
        if (
            !navLinks.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMenu();
        }
    });
}


// SCROLL EFFECTS

const navbar = getElement("navbar");
const scrollProgress = getElement("scrollProgress");
const backToTop = getElement("backToTop");

function onScroll() {
    const scrollTop = window.scrollY;

    const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    const progress = docHeight > 0
        ? (scrollTop / docHeight) * 100
        : 0;

    if (scrollProgress) {
        scrollProgress.style.width = progress + "%";
    }

    if (navbar) {
        navbar.classList.toggle("scrolled", scrollTop > 40);
    }

    if (backToTop) {
        backToTop.classList.toggle("show", scrollTop > 500);
    }
}

window.addEventListener("scroll", onScroll, { passive: true });

onScroll();


// ACTIVE SECTION

const sections = document.querySelectorAll("main section[id]");
const menuLinks = document.querySelectorAll(
    ".nav-links a:not(.nav-cta)"
);
const pageDots = document.querySelectorAll(".page-dots a");

function setActive(id) {
    menuLinks.forEach(function (link) {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + id
        );
    });

    pageDots.forEach(function (dot) {
        dot.classList.toggle(
            "active",
            dot.getAttribute("href") === "#" + id
        );
    });
}

if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    setActive(entry.target.id);
                }
            });
        },
        {
            rootMargin: "-45% 0px -50% 0px"
        }
    );

    sections.forEach(function (section) {
        sectionObserver.observe(section);
    });
}


// REVEAL ON SCROLL

function initializeReveal() {
    const revealElements = document.querySelectorAll(
        ".reveal:not(.visible)"
    );

    if (!("IntersectionObserver" in window)) {
        revealElements.forEach(function (element) {
            element.classList.add("visible");
        });

        return;
    }

    const revealObserver = new IntersectionObserver(
        function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.15,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    revealElements.forEach(function (element) {
        revealObserver.observe(element);
    });
}


// SKILL BAR ANIMATION

function initializeSkillBars() {
    const skillBars = document.querySelectorAll(".bar span");

    if (!("IntersectionObserver" in window)) {
        skillBars.forEach(function (bar) {
            bar.style.width = (bar.dataset.width || 0) + "%";
        });

        return;
    }

    const barObserver = new IntersectionObserver(
        function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.style.width =
                        (entry.target.dataset.width || 0) + "%";

                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.5
        }
    );

    skillBars.forEach(function (bar) {
        barObserver.observe(bar);
    });
}


// NUMBER COUNTERS

function initializeCounters() {
    const counters = document.querySelectorAll(".counter");

    function animateCounter(counter) {
        const target = Number(counter.dataset.target);

        if (!Number.isFinite(target)) return;

        const duration = 1500;
        const start = performance.now();

        function update(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            counter.textContent = Math.floor(eased * target);

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                counter.textContent = target;
            }
        }

        requestAnimationFrame(update);
    }

    if (!("IntersectionObserver" in window)) {
        counters.forEach(animateCounter);
        return;
    }

    const counterObserver = new IntersectionObserver(
        function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.6
        }
    );

    counters.forEach(function (counter) {
        counterObserver.observe(counter);
    });
}


// PROJECT FILTER

function initializeProjectFilter() {
    const filterButtons = document.querySelectorAll(".filter-btn");

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const filter = button.dataset.filter;

            filterButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            const projectCards = document.querySelectorAll(".project-card");

            projectCards.forEach(function (card) {
                const match =
                    filter === "all" ||
                    card.dataset.category === filter;

                card.classList.remove("pop");

                if (match) {
                    card.classList.remove("hide");
                    card.classList.add("visible");

                    void card.offsetWidth;

                    card.classList.add("pop");
                } else {
                    card.classList.add("hide");
                }
            });
        });
    });
}


// CONTACT FORM

const contactForm = getElement("contactForm");
const formStatus = getElement("formStatus");

if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name =
            contactForm.querySelector('[name="name"]')?.value.trim() || "";

        const email =
            contactForm.querySelector('[name="email"]')?.value.trim() || "";

        const subject =
            contactForm.querySelector('[name="subject"]')?.value.trim() || "";

        const message =
            contactForm.querySelector('[name="message"]')?.value.trim() || "";

        const myEmail = portfolioData?.personalInfo?.email;

        if (!myEmail) {
            if (formStatus) {
                formStatus.textContent = "Email address is unavailable.";
            }

            return;
        }

        const body = message + "\n\n— " + name + " (" + email + ")";

        const mailto =
            "mailto:" + myEmail +
            "?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body);

        if (formStatus) {
            formStatus.textContent =
                "Thank you, " + name + "! Your email app should open now.";
        }

        window.location.href = mailto;

        contactForm.reset();
    });
}


// BACK TO TOP

if (backToTop) {
    backToTop.addEventListener("click", function (event) {
        event.preventDefault();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}


// INITIALIZE DYNAMIC INTERACTIONS

function initializeDynamicInteractions() {
    initializeReveal();
    initializeSkillBars();
    initializeCounters();
    initializeProjectFilter();
}

// DARK / LIGHT MODE TOGGLE

const themeToggle = getElement("themeToggle");

if (themeToggle) {
    themeToggle.addEventListener("click", function () {
        document.body.classList.toggle("light-theme");

        const isLightMode =
            document.body.classList.contains("light-theme");

        themeToggle.innerHTML = isLightMode ? "☾" : "☼";

        themeToggle.setAttribute(
            "aria-label",
            isLightMode
                ? "Switch to dark mode"
                : "Switch to light mode"
        );
    });
}


// START PORTFOLIO

loadPortfolio();
