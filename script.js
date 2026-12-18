
// =========================
// LIGHT AND DARK MODE
// =========================

const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;

function applyTheme(theme, save = true) {

    root.setAttribute("data-theme", theme);

    themeToggle.textContent =
        theme === "dark" ? "☀" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
    );

    if (!save) return;
    try {
        localStorage.setItem("portfolio-theme", theme);
    } catch {
        // Theme switching still works without storage.
    }
}

applyTheme(root.dataset.theme, false);

themeToggle.addEventListener("click", () => {

    const currentTheme =
        root.getAttribute("data-theme");

    applyTheme(
        currentTheme === "dark" ? "light" : "dark"
    );

});


// =========================
// MOBILE NAVIGATION
// =========================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function closeMenu() {

    navLinks.classList.remove("active");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");

}

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

});

document.querySelectorAll(".nav-links a")
    .forEach(link => {

        link.addEventListener("click", closeMenu);

    });

document.addEventListener("keydown", event => {

    if (event.key === "Escape" && navLinks.classList.contains("active")) {
        closeMenu();
        menuToggle.focus();
    }

});

const $ = selector => document.querySelector(selector);
matchMedia("(max-width: 1100px)").addEventListener("change", closeMenu);
for (const event of ["click", "focusin"]) {
    document.addEventListener(event, e => {
        if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
    });
}
menuToggle.addEventListener("click", () => {
    if (navLinks.classList.contains("active")) navLinks.querySelector("a").focus();
});
$("#year").textContent = new Date().getFullYear();
$(".cv-actions").hidden = !portfolio.cv.enabled;
if (portfolio.cv.enabled) {
    const cv = $("#cv");
    cv.href = portfolio.cv.path;
    $("#view-cv").href = portfolio.cv.path;
    cv.download = "Nimsara-Rajapaksha-CV.pdf";
    cv.removeAttribute("aria-disabled");
    cv.textContent = "Download CV (PDF)";
}

// Content is plain text. Only allow web and relative asset URLs.
function add(parent, tag, text = "", className = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    parent.append(node);
    return node;
}
function valid(url) {
    try {
        if (!url) return false;
        const target = new URL(url, document.baseURI);
        return /^https?:$/.test(target.protocol) ||
            (location.protocol === "file:" && target.href.startsWith(new URL(".", document.baseURI).href));
    }
    catch { return false; }
}
function picture(parent, item) {
    if (!valid(item.src)) return;
    const img = add(parent, "img");
    img.alt = item.alt || item.title || "";
    img.loading = "lazy";
    img.src = item.src;
}
function tags(parent, labels = []) {
    const row = add(parent, "div", "", "tags");
    labels.forEach(label => add(row, "span", label));
}
portfolio.skills.forEach(([title, skills, description, example]) => {
    const card = add($("#skills .cards"), "article", "", "panel");
    add(card, "h3", title);
    if (description) add(card,"p",description);
    tags(card,skills);
    for (const badge of card.querySelectorAll(".tags span")) {
        if (badge.textContent === "Figma") add(badge,"small","Expert","skill-level");
    }
    const project = portfolio.projects.find(item => item.id === example);
    if (!example) return;
    const local = example === "experience";
    const label = local ? "ExamGuard in Experience" : project ? project.title + " source code" : "GitHub repositories";
    const link = add(card,"a",label + (local ? " \u2193" : " \u2197"));
    link.href = local ? "#experience" : project?.github || "https://github.com/Nimsara-Rajapaksha?tab=repositories";
    if (!local) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }
});

const paths = [
    "M7 6 1 12l6 6M17 6l6 6-6 6M14 3l-4 18",
    "M2 4h20v16H2zM2 9h20M6 6.5h1",
    "M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
    "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
    "M2 4h20v13H2zM12 17v4m-5 0h10M6 8l3 3-3 3m6 0h4",
    "M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10",
    "M6 15 2 5l6 2 4-5 4 5 6-2-4 10zM6 18h12M8 21h8",
    "M5 21h14l-1-4H6zM8 17l6-8-8 4-2-3 6-7 1 2q9 0 7 12",
    "M3 20h18M5 16v-4m6 4V9m6 7V6M3 10l6-6 4 1 7-3"
];
function addCardIcon(card, pathData) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d", pathData);
    svg.append(path);
    card.prepend(svg);
}
document.querySelectorAll("#skills article, #beyond article:not(#rheon)").forEach((card,i) => {
    addCardIcon(card, paths[i] || paths[0]);
});

function setupEducation() {
    const panel = $("#education .academic-profile");
    const entries = [...document.querySelectorAll("#education li")];
    const data = [
        ["vau", "Current degree", "https://www.vau.ac.lk/", ["Software development","Networking","Embedded systems","UI/UX design"]],
        ["bcg", "Advanced Level", "https://bcg.lk/", ["Engineering technology"]],
        ["esoft", "IT qualification", "https://esoft.lk/", ["Information technology"]],
        ["british", "Language qualification", "https://britishway.lk/", ["English"]]
    ];
    let selected = -1;
    function show(i) {
        if (selected === i) return;
        selected = i;
        entries.forEach((li,n) => {
            li.classList.toggle("selected", i === n);
            li.querySelector("button").setAttribute("aria-pressed", i === n);
        });
        const li = entries[i], [logo, label, site, topics] = data[i];
        panel.replaceChildren();
        const header = add(panel,"div","","academic-header");
        const image = add(header,"img");
        image.alt = "";
        image.src = "assets/images/education/" + logo + ".png";
        const title = add(header,"div");
        add(title,"strong",label,"detail-label");
        add(title,"h3",li.querySelector("h3").textContent);
        add(panel,"p",li.querySelector("p").textContent);
        if (i === 0) {
            add(panel,"p","Second year \u00b7 Expected graduation in 2029");
            const years = add(panel,"div","","degree-years");
            for (let year=1;year<=4;year++) {
                const marker = add(years,"span","Year " + year);
                if (year === 2) marker.setAttribute("aria-current","step");
            }
            add(panel,"h4","Areas of interest");
            tags(panel,topics);
        } else {
            add(panel,"p",li.querySelector(".detail-label").textContent);
        }
        const link = add(panel,"a","Visit institution \u2197");
        link.href = site;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        add(panel,"h4","Completed diplomas","diploma-heading");
        entries.slice(2).forEach(entry => add(panel,"div",entry.querySelector("p").textContent + " \u00b7 " + entry.querySelector(".detail-label").textContent.slice(-4),"diploma-row"));
    }
    entries.forEach((li,i) => {
        const heading = li.querySelector("h3");
        const name = heading.textContent;
        heading.replaceChildren();
        const button = add(heading,"button",name);
        button.type = "button";
        button.setAttribute("aria-controls","academic-overview");
        li.addEventListener("pointerenter",e => { if (e.pointerType === "mouse") show(i); });
        button.onfocus = () => show(i);
        button.onclick = () => {
            show(i);
            if (matchMedia("(max-width: 850px)").matches) panel.scrollIntoView({block:"nearest"});
        };
    });
    panel.id = "academic-overview";
    panel.hidden = false;
    show(0);
}
setupEducation();

function setupExperience(section, track) {
    const cards = Array.from(track.children);
    if (cards.length < 2) return;
const frame = add(section,"div","","experience-window");
    frame.append(track);
    section.setAttribute("aria-label","Experience");
    frame.tabIndex = 0;
    frame.setAttribute("role","group");
    frame.setAttribute("aria-label","Experience carousel. Use left and right arrow keys to browse.");
    const status = add(section,"span","","experience-status");
    status.setAttribute("aria-live","polite");
    for (const card of cards) {
        const copy = card.cloneNode(true);
        copy.setAttribute("aria-hidden","true");
        copy.querySelectorAll("button").forEach(button => button.tabIndex = -1);
        track.append(copy);
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let paused = reduce.matches, hovered = frame.matches(":hover") && matchMedia("(any-hover: hover)").matches, visible = false;
    let position = 0, step = 0, last = 0, request = 0, drag = null;
    function paint() {
        position = (position % cards.length + cards.length) % cards.length;
        track.style.transform = "translate3d(" + (-position * step) + "px,0,0)";
    }
    new ResizeObserver(() => {
        step = parseFloat(getComputedStyle(cards[0]).width) + parseFloat(getComputedStyle(track).columnGap);
        paint();
    }).observe(track);
    function tick(now) {
        if (last && step) position += Math.min(now-last,50) * .042 / step;
        last = now;
        paint();
        request = requestAnimationFrame(tick);
    }
    function sync() {

        if (request) cancelAnimationFrame(request);
        request = last = 0;
        if (visible && !paused && !hovered && !document.hidden && drag === null &&
            !section.querySelector(":focus-visible")) request = requestAnimationFrame(tick);
    }
    function move(direction) {
        position = direction > 0 ? Math.floor(position+.01)+1 : Math.ceil(position-.01)-1;
        paint();
        status.textContent = cards[position].querySelector("h3").textContent;
    }
    frame.addEventListener("keydown", e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
    });
    frame.addEventListener("pointerenter", e => {
        if (e.pointerType !== "touch") { hovered = true; sync(); }
    });
    frame.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") { hovered = false; sync(); } });
    section.addEventListener("focusin",sync);
    section.addEventListener("focusout",() => queueMicrotask(sync));
    let suppressPhoto = false;
    track.addEventListener("click", e => {
        const button = e.target.closest("[data-photo]");
        if (!button || (suppressPhoto && e.detail)) return;
        const index = Array.from(track.children).indexOf(button.closest("article")) % cards.length;
        openPhoto(portfolio.extras.Experience[index].photos, Number(button.dataset.photo));
    });
    frame.addEventListener("pointerdown", e => {
        if (drag || !step || e.button !== 0 || !e.isPrimary) return;
        suppressPhoto = false;
        (e.target.closest("[data-photo]") || frame).setPointerCapture(e.pointerId);
        drag = { id:e.pointerId, x:e.clientX, origin:position };
        frame.classList.add("dragging");
        if (e.pointerType !== "touch") hovered = true;
        sync();
    });
    frame.addEventListener("pointermove", e => {
        if (drag?.id !== e.pointerId || !step) return;
        if (Math.abs(drag.x - e.clientX) > 5) suppressPhoto = true;
        position = drag.origin + (drag.x - e.clientX) / step;
        paint();
    });
    function release(e) {
        if (drag?.id !== e.pointerId) return;
        if (e.pointerType === "touch" && e.type === "pointerup") {
            const delta = drag.x - e.clientX;
            if (Math.abs(delta) > 35) {
                position = drag.origin;
                move(Math.sign(delta));
            }
        }
        if (e.pointerType === "mouse") hovered = frame.matches(":hover");
        drag = null;
        frame.classList.remove("dragging");
        sync();
    }
    for (const event of ["pointerup","pointercancel","lostpointercapture"])
        frame.addEventListener(event,release);
    document.addEventListener("visibilitychange",sync);
    reduce.addEventListener("change",() => { paused = reduce.matches; sync(); });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    }).observe(frame);
    sync();
}

for (const [name, items] of Object.entries(portfolio.extras)) {
    if (!items.length) continue;
    const section = add($("#extras"), "section", "", "section");
    add(section,"h2",name);
    if (name === "Experience") {
        section.id = "experience";
        const grid = add(section,"div","","cards");
        for (const item of items) {
            const card = add(grid,"article","","panel");
            addCardIcon(card, item.icon === "trophy" ? paths[7] : paths[0]);
            add(card,"strong",item.date || item.type);
            add(card,"h3",item.title);
            if (item.organization) add(card,"div",item.organization,"organization");
            if (item.photos?.length) {
                const row = add(card,"div","","experience-photos");
                item.photos.forEach((photo,index) => {
                    const button = add(row,"button");
                    button.type = "button";
                    button.dataset.photo = index;
                    button.setAttribute("aria-label","Enlarge " + photo.alt);
                    picture(button,{src:photo.thumb,alt:photo.alt});
                    const image = button.firstChild;
                    image.draggable = false;
                    image.style.objectPosition = "50% " + photo.y + "%";
                });
            }
            add(card,"p",item.description);
            if (item.skills) add(card,"p",item.skills);
            if (item.technologies?.length) tags(card,item.technologies);
        }
        setupExperience(section,grid);
        continue;
    }
    items.forEach(item => {
        add(section,"h3",item.title);
        add(section,"p",[item.date,item.description].filter(Boolean).join(" · "));
    });
}

// Projects, articles and photography share category controls.
function collection(selector, items, render) {
    if (!items.length) return;
    const section = $(selector);
    section.hidden = false;
    section.querySelector(".notice")?.remove();
    const filters = add(section,"div","","filters");
    const grid = add(section,"div","","cards");
    function show(category) {
        for (const button of filters.children) {
            button.setAttribute("aria-pressed", button.value === category);
        }
        grid.replaceChildren();
        const visible = items.filter(item => !category || item.category === category);
        visible.forEach((item,index) => render(grid,item,index,visible));
    }
    const categories = new Set(items.map(item => item.category).filter(Boolean));
    if (categories.size > 1) {
        for (const category of ["",...categories]) {
            const button = add(filters,"button",category || "All","btn btn-outline");
            button.value = category;
            button.onclick = () => show(category);
        }
    }
    show("");
}
function entry(grid,item) {
    const card = add(grid,"article","","panel entry");
    if (item.id) card.id = "entry-" + grid.parentElement.id + "-" + item.id;
    if (valid(item.video)) {
        const video = add(card,"video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "none";
        video.poster = item.cover;
        video.src = item.video;
        video.setAttribute("aria-label", item.title + " gameplay trailer");
    } else picture(card,{src:item.cover, alt:item.coverAlt});
    add(card,"small",[item.category,item.status,item.date,item.readTime].filter(Boolean).join(" · "));
    add(card,"h3",item.title);
    add(card,"p",item.description);
    tags(card,item.technologies || item.tags);
    return card;
}
const studyDialog = add(document.body,"dialog","","project-study");
studyDialog.setAttribute("aria-labelledby","study-title");
function showStudy(item,images,actions) {
    document.querySelector("#projects video")?.pause();
    studyDialog.replaceChildren();
    const bar = add(studyDialog,"div","","study-bar");
    add(bar,"strong","Case study");
    const close = add(bar,"button","Close \u00d7","btn btn-outline");
    close.onclick = () => studyDialog.close();
    const body = add(studyDialog,"div","","study-body");
    add(body,"h2",item.title).id = "study-title";
    add(body,"p",item.projectType + " \u00b7 Independent developer");
    tags(body,item.technologies);
    const gallery = add(body,"div","","study-gallery");
    images.forEach((image,index) => {
        const button = add(gallery,"button");
        button.setAttribute("aria-label","Enlarge " + image.alt);
        picture(button,{src:image.thumb || image.src,alt:image.alt});
        button.onclick = () => openPhoto(images,index);
    });
    for (const [heading,value] of Object.entries(item.study)) {
        add(body,"h3",heading);
        if (Array.isArray(value)) {
            const list = add(body,"ul");
            value.forEach(point => add(list,"li",point));
        } else add(body,"p",value);
    }
    body.append(actions.cloneNode(true));
    studyDialog.showModal();
    studyDialog.scrollTop = 0;
}

collection("#projects",portfolio.projects,(grid,item) => {
    const card = entry(grid,item);
    const images = [...(item.cover && !item.video ? [{src:item.cover,alt:item.coverAlt}] : []), ...(item.screenshots || [])];
    const cover = card.querySelector("img");
    if (cover) {
        const zoom = add(card,"button","","project-cover");
        zoom.setAttribute("aria-label","Enlarge " + item.title + " screenshot");
        card.prepend(zoom);
        zoom.append(cover);
        zoom.onclick = () => openPhoto(images,0);
    }
    if (item.screenshots?.length) {
        const strip = document.createElement("div");
        strip.className = "shot-strip";
        card.querySelector("small").before(strip);
        item.screenshots.slice(0,3).forEach((shot,i) => {
            const button = add(strip,"button");
            button.type = "button";
            button.setAttribute("aria-label","Enlarge " + shot.alt);
            picture(button,{src:shot.thumb || shot.src,alt:shot.alt});
            button.onclick = () => openPhoto(images,images.indexOf(shot));
            if (i === 2 && item.screenshots.length > 3)
                add(button,"span","+" + (item.screenshots.length - 3));
        });
    }
    const actions = add(card,"div","","project-actions");
    for (const [label,url] of [[item.demoLabel || "Live Demo",item.demo],["GitHub ↗",item.github]]) {
        if (!valid(url)) continue;
        const link = add(actions,"a",label,url === item.demo ? "launch" : "");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", item.title + " " + label + " (opens in a new tab)");
    }

    if (images.length > 1 || item.video && images.length) {
        const view = add(card,"button","View screenshots (" + images.length + ")","view-shots");
        view.onclick = () => openPhoto(images,0);
    }
    if (item.study) {
        const study = add(card,"button","View case study \u2197","study-open");
        study.setAttribute("aria-haspopup","dialog");
        study.setAttribute("aria-label","View case study for " + item.title);
        study.onclick = () => showStudy(item,images,actions);
    }
});
collection("#blog",portfolio.articles,(grid,item) => {
    const card = entry(grid,item);
    if (item.body) {
        const details = add(card,"details");
        add(details,"summary","Read article");
        add(details,"p",item.body);
    } else if (valid(item.url)) {
        const link = add(card,"a","Read article");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
    }
});

const viewer = $("dialog:not(.project-study)");
const [,previous,next] = viewer.querySelectorAll("button");
function openPhoto(items,index) {
    function move(step) {
        index = (index + step + items.length) % items.length;
        const item = items[index];
        const img = viewer.querySelector("img");
        img.src = item.src;
        img.alt = item.alt || item.title;
        viewer.querySelector("p").textContent =
            [item.title || item.alt,item.caption,item.date,index+1+" / "+items.length].filter(Boolean).join(" · ");
    }
    previous.hidden = next.hidden = items.length === 1;
    previous.onclick = () => move(-1);
    next.onclick = () => move(1);
    viewer.onkeydown = e => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
    };
    move(0);
    viewer.showModal();
}
const footwear = [...document.querySelectorAll("#rheon button")];
const products = footwear.map(button => {
    const image = button.querySelector("img");
    return {src:image.src,alt:image.alt};
});
footwear.forEach((button,index) => {
    button.setAttribute("aria-label","Enlarge " + products[index].alt);
    button.onclick = () => openPhoto(products,index);
});

collection("#gallery",portfolio.photos.filter(item => valid(item.src)),(grid,item,index,items) => {
    const button = add(grid,"button","","panel entry");
    picture(button,item);
    add(button,"strong",item.title);
    add(button,"p",item.caption);
    button.onclick = () => {
        button.focus({preventScroll:true});
        openPhoto(items,index);
    };
});

// Native constraint messages also handle keyboard submission.
const copyEmail = $("#copyEmail");
copyEmail.hidden = false;
copyEmail.onclick = async () => {
    const address = $("#contact a[href^=mailto]");
    const notice = $("#emailNotice");
    try {
        await navigator.clipboard.writeText(address.textContent);
        notice.textContent = "Email address copied.";
    } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        notice.textContent = "Copy the selected email address.";
    }
};
const form = $("#contact form");
const feedback = form.querySelector("[role=status]");
const send = form.querySelector("button");
function draft() {
    const data = new FormData(form);
    const subject = data.get("subject").trim();
    const body = data.get("message").trim() + "\n\n" + data.get("name").trim() + "\n" + data.get("email").trim();
    return {subject,body};
}
$("#copyDraft").onclick = async () => {
    if (!form.reportValidity()) return;
    const {subject, body} = draft();
    try {
        await navigator.clipboard.writeText(subject + "\n\n" + body);
        feedback.textContent = "Message copied. Paste it into an email to sesath15@gmail.com.";
    } catch {
        feedback.textContent = "Select and copy the text below. Email it to sesath15@gmail.com.";
        const box = add(feedback,"textarea");
        box.readOnly = true;
        box.value = subject + "\n\n" + body;
        box.setAttribute("aria-label","Email draft");
        box.select();
    }
};
if (portfolio.endpoint) { feedback.textContent = ""; send.textContent = "Send message"; }
form.oninput = e => e.target.setCustomValidity(e.target.value.trim() ? "" : "Please enter a value.");
form.onsubmit = async event => {
    event.preventDefault();
    if (!portfolio.endpoint) {
        const {subject,body} = draft();
        location.href = "mailto:sesath15@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        feedback.textContent = "If your email app did not open, copy the message and email it to sesath15@gmail.com.";
        feedback.tabIndex = -1;
        feedback.focus();
        return;
    }
    send.disabled = true;
    feedback.textContent = "Sending…";
    try {
        const result = await fetch(portfolio.endpoint, {method:"POST",body:new FormData(form)});
        if (!result.ok) throw Error();
        form.reset();
        feedback.textContent = "Message accepted. Thank you.";
    } catch {
        feedback.textContent = "Could not confirm delivery. Please use the email link.";
    } finally { send.disabled = false; }
};
form.hidden = false;

// Scroll and motion
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const links = [...navLinks.querySelectorAll("a")];
const sections = links.map(link => $(link.hash));
let pending = false;
function updateScroll() {
    pending = false;
    const distance = Math.max(1,root.scrollHeight - innerHeight);
    $("#progress").style.transform = "scaleX(" + Math.min(1,scrollY/distance) + ")";
    $("#topLink").hidden = scrollY < 500;
    let current = 0;
    sections.forEach((section,i) => {
        if (section.getBoundingClientRect().top <= 130 || scrollY >= distance-1) current = i;
    });
    links.forEach((link,i) => {
        if (i === current) link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
    });
}
function schedule() {
    if (!pending) requestAnimationFrame(updateScroll);
    pending = true;
}
addEventListener("scroll", () => {
    const trailer = $("#entry-projects-evolution-zero video");
    if (trailer && !trailer.paused) trailer.pause();
    schedule();
}, {passive:true});
new ResizeObserver(schedule).observe(document.body);
updateScroll();

const reveal = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
    if (isIntersecting) {
        target.classList.add("reveal");
        reveal.unobserve(target);
    }
}));
document.querySelectorAll(".section h2,.academic-timeline li").forEach(el => reveal.observe(el));

const interests = ["Software Development","Game Design","Computer Networking","IoT"];
const typed = $(".interest strong");
let timer, visible = false, phrase = 0, count = interests[0].length, deleting = true;
function type() {
    count += deleting ? -1 : 1;
    typed.textContent = interests[phrase].slice(0,count);
    if (!count) {
        phrase = (phrase+1)%interests.length;
        deleting = false;
    } else if (count === interests[phrase].length) deleting = true;
    timer = setTimeout(type,count === interests[phrase].length ? 2000 : deleting ? 45 : 90);
}
function resume() {
    clearTimeout(timer);
    if (motion.matches) typed.textContent = interests[phrase];
    else if (visible && !document.hidden) timer = setTimeout(type,1500);
}
new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
}).observe($("#home"));
document.addEventListener("visibilitychange",resume);
motion.addEventListener("change",resume);

const localClock = new Intl.DateTimeFormat("en-GB", {
    timeZone:"Asia/Colombo", hour:"2-digit", minute:"2-digit", hour12:false
});
let clockTimer;
function refreshClock() {
    clearTimeout(clockTimer);
    if (document.hidden) return;
    $("#localTime").textContent = localClock.format(new Date()) + " SLST";
    clockTimer = setTimeout(refreshClock,60000 - Date.now()%60000);
}
document.addEventListener("visibilitychange",refreshClock);
refreshClock();


// A field of points bends around movement and settles when the mouse stops.
function setupDrift() {
    const canvas = $("#drift");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width, height, spacing, frame, lastTime;
    let x = 0, y = 0, targetX = 0, targetY = 0, strength = 0;

    function draw() {
        ctx.clearRect(0,0,width,height);
        const dark = root.dataset.theme === "dark";
        const radius = Math.min(115,width*.2);
        ctx.globalAlpha = .13;
        ctx.fillStyle = dark ? "#afbaff" : "#5448b9";
        for (let col=0; col<width+spacing; col+=spacing) {
            for (let row=0; row<height+spacing; row+=spacing) {
                const dx = col-x, dy = row-y;
                const weight = strength * Math.max(0,1-(dx*dx+dy*dy)/(radius*radius))**3;
                ctx.fillRect(col+dx*weight*.1,row+dy*weight*.1,1.4,1.4);
            }
        }
        ctx.globalAlpha = 1;
    }
    function reset() {
        cancelAnimationFrame(frame);
        frame = strength = 0;
        width = innerWidth;
        height = innerHeight;
        spacing = width < 760 ? 36 : Math.max(25,Math.ceil(Math.sqrt(width*height/3200)));
        const scale = Math.min(devicePixelRatio,1.5);
        canvas.width = width*scale;
        canvas.height = height*scale;
        ctx.setTransform(scale,0,0,scale,0,0);
        draw();
    }
    function animate(now) {
        const elapsed = Math.max(0,now-lastTime);
        const ease = 1-Math.exp(-elapsed/85);
        x += (targetX-x)*ease;
        y += (targetY-y)*ease;
        strength *= Math.exp(-elapsed/100);
        lastTime = now;
        if (strength < .015) strength = 0;
        draw();
        frame = strength ? requestAnimationFrame(animate) : 0;
    }
    document.addEventListener("pointermove",event => {
        if (motion.matches || event.pointerType !== "mouse" || document.hidden) return;
        targetX = event.clientX;
        targetY = event.clientY;
        strength = Math.min(1,strength+.18);
        if (!frame) {
            x = targetX;
            y = targetY;
            lastTime = performance.now();
            frame = requestAnimationFrame(animate);
        }
    },{passive:true});
    window.addEventListener("resize",reset);
    document.addEventListener("visibilitychange",reset);
    motion.addEventListener("change",reset);
    new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:["data-theme"]});
    reset();
}
setupDrift();
