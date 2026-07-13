document.getElementById("year").textContent = new Date().getFullYear();

function setText(selector, value) {
  if (value == null) return;
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = value;
  });
}

function syncList(container, itemSelector, items, populate) {
  if (!container || !Array.isArray(items) || items.length === 0) return;
  const existing = Array.from(container.querySelectorAll(itemSelector));
  const template = existing[0];
  items.forEach((item, i) => {
    let el = existing[i];
    if (!el) {
      el = template.cloneNode(true);
      container.insertBefore(el, container.querySelector(".service-card-cta") || null);
    }
    populate(el, item);
  });
  existing.forEach((el, i) => {
    if (i >= items.length) el.remove();
  });
}

function renderContent(data) {
  if (data.hero) {
    setText('[data-cms="hero.eyebrow"]', data.hero.eyebrow);
    setText('[data-cms="hero.headingLine1"]', data.hero.headingLine1);
    setText('[data-cms="hero.headingEm"]', data.hero.headingEm);
    setText('[data-cms="hero.headingLine2"]', data.hero.headingLine2);
    setText('[data-cms="hero.lede"]', data.hero.lede);
    setText('[data-cms="hero.ctaPrimary"]', data.hero.ctaPrimary);
    setText('[data-cms="hero.ctaSecondary"]', data.hero.ctaSecondary);
  }

  if (Array.isArray(data.strip)) {
    syncList(document.querySelector(".strip-inner"), "p", data.strip, (el, text) => {
      el.textContent = text;
    });
  }

  if (data.services) {
    setText('[data-cms="services.eyebrow"]', data.services.eyebrow);
    setText('[data-cms="services.heading"]', data.services.heading);
    setText('[data-cms="services.lede"]', data.services.lede);

    syncList(
      document.querySelector(".service-grid"),
      ".service-card:not(.service-card-cta)",
      data.services.items,
      (el, item) => {
        el.querySelector(".service-index").textContent = item.index;
        el.querySelector("h3").textContent = item.title;
        el.querySelector("p").textContent = item.body;
      }
    );

    setText(".service-card-cta h3", data.services.ctaTitle);
    setText(".service-card-cta p", data.services.ctaBody);
    setText(".service-card-cta .btn", data.services.ctaButton);
  }

  if (data.approach) {
    setText('[data-cms="approach.eyebrow"]', data.approach.eyebrow);
    setText('[data-cms="approach.heading"]', data.approach.heading);
    setText('[data-cms="approach.paragraph1"]', data.approach.paragraph1);
    setText('[data-cms="approach.paragraph2"]', data.approach.paragraph2);

    syncList(document.querySelector(".approach-steps"), ".step", data.approach.steps, (el, step) => {
      el.querySelector(".step-num").textContent = step.num;
      el.querySelector("h3").textContent = step.title;
      el.querySelector("p").textContent = step.body;
    });
  }

  if (data.contact) {
    setText('[data-cms="contact.eyebrow"]', data.contact.eyebrow);
    setText('[data-cms="contact.heading"]', data.contact.heading);
    setText('[data-cms="contact.lede"]', data.contact.lede);
  }
}

fetch("content.json", { cache: "no-store" })
  .then((res) => (res.ok ? res.json() : null))
  .then((data) => {
    if (data) renderContent(data);
  })
  .catch(() => {
    /* keep static fallback copy already in the HTML */
  });

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

navToggle.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);

  fetch("/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(data).toString(),
  })
    .then(() => {
      status.textContent = "Thanks — we'll be in touch soon.";
      status.className = "form-status success";
      form.reset();
    })
    .catch(() => {
      status.textContent = "Something went wrong. Please try again.";
      status.className = "form-status error";
    });
});
