// Wroc.NET opening deck renderer.
// Fills <section data-slide="..."> placeholders in index.html with data from
// data.js (window.DECK, built by slides/meetings/build.rb), adds the shared
// chrome to every slide and starts reveal.js. Any HTML already inside a
// placeholder is kept and placed where the slide type expects extra content.
//
// Slide types (data-slide) and their attributes:
//   cover                       title slide: talks, speakers, date, venue
//   about       data-members    community stats as of the meeting date (+ member count, e.g. "2400+")
//   partners, media             partners / media patrons from _data/partners.yml
//   season      data-kicker     this and the next two meeting dates
//   venue                       venue name and address; inner HTML = the venue notes
//   speaker-call, organizers, whatsapp, after-party
//   next-meeting                talks of the next numbered meeting
//   agenda      data-times      comma-separated times, one per talk, an extra one = after party
//               data-panel      adds an optional speakers' panel after the talks; value = time (default "Potem")
//               data-hosts      organizers joining the panel, comma-separated names from _data/organizers.yml
//   talk        data-talk       intro slide of talk N (0-based); data-dim = photo dimming
//   panel       data-dim        backdrop for a discussion panel with all the evening's speakers
//               data-hosts      as in agenda: organizers who join the speakers
// Every slide can set data-footer (text or "none"); the default comes from <body data-footer>.
(function () {
  "use strict";

  const D = window.DECK;
  const ROOT = "../../../"; // repository root, relative to slides/meetings/<nr>/
  const SHARED = "../shared/images/";
  const MONTHS = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  const SHORT = ["STY", "LUT", "MAR", "KWI", "MAJ", "CZE", "LIP", "SIE", "WRZ", "PAŹ", "LIS", "GRU"];

  const esc = (value) => String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const asset = (path) => ROOT + String(path).replace(/^\//, "");
  const parts = (iso) => iso.split("-").map(Number);
  const longDate = (iso) => { const [y, m, d] = parts(iso); return `${d} ${MONTHS[m - 1]} ${y}`; };
  const shortDate = (iso) => { const [, m, d] = parts(iso); return `${d} ${SHORT[m - 1]}`; };
  const names = (talk) => talk.speakers.map((s) => s.name).join(", ");
  // No grey silhouette on slides: a speaker without a photo shows only the name.
  const portrait = (person, size) => /placeholder\.png$/.test(person.photo) ? "" : `<img class="portrait" src="${esc(asset(person.photo))}" alt="${esc(person.name)}"${size ? ` style="width:${size}px;height:${size}px"` : ""}>`;
  const header = (kicker, title) => `<div class="kicker">${kicker}</div><h1 class="title">${title}</h1>`;
  const speakerTalks = D.meeting.talks.filter((t) => t.speakers.length);
  // Full title minus the short banner title it starts with ("Short: rest" -> "rest").
  const subtitle = (t) => t.short_title === t.title ? "" : t.title.startsWith(t.short_title) ? t.title.slice(t.short_title.length).replace(/^[\s:\-–]+/, "") : t.title;
  // Organizers named in data-hosts, in that order.
  const hostsOf = (section) => (section.dataset.hosts || "").split(",").map((n) => n.trim()).filter(Boolean).map((name) => {
    const person = D.organizers.find((o) => o.name === name);
    if (!person) throw new Error(`Unknown organizer in data-hosts: ${name}`);
    return person;
  });
  const talkAt = (section) => D.meeting.talks[Number(section.dataset.talk || 0)];

  const slides = {
    cover(slot) {
      const people = D.meeting.talks.flatMap((t) => t.speakers);
      const size = people.length > 2 ? 140 : 180;
      return {
        html: `
          <div class="kicker signal">${D.meeting.number}. spotkanie Wroc.NET</div>
          <div class="talks">${D.meeting.talks.map((t) => `
            <div><div class="who">${esc(names(t) || "Panel dyskusyjny")}</div><h2>${esc(t.short_title)}</h2></div>`).join("")}
          </div>${slot}
          <div class="when">${longDate(D.meeting.date).toUpperCase()} · ${D.meeting.time} · ${esc(D.venue.name.toUpperCase())}</div>
          <div class="side" style="background-image:url('${SHARED}panel-gradient-cover.jpg')">
            <img class="logo" src="${asset("assets/images/logo.png")}" alt="Wroc.NET">
            ${people.map((p) => `<figure>${portrait(p, size)}<figcaption>${esc(p.name)}</figcaption></figure>`).join("")}
          </div>`,
        className: "cover",
        footer: false
      };
    },

    about(slot, section) {
      const s = D.stats;
      const members = section.dataset.members;
      return {
        html: `
          <div class="kicker signal">Od ${s.since} roku</div>
          <h1 class="title">O grupie · Wroc.NET w liczbach</h1>
          <p class="lead" style="color:#fff;font-weight:700">Wrocławska społeczność programistów .NET</p>
          <div class="stats">
            ${[[s.years, "lat społeczności"], [s.meetings, "spotkań"], [s.speakers, "prelegentów i prelegentek"], [s.talks, "prezentacji"]]
              .map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}
          </div>
          <div class="stats big">
            ${members ? `<div class="stat"><b>${esc(members)}</b><span>członków społeczności</span></div>` : ""}
            <div class="stat"><b>+ ${s.extra_events}</b><span>dodatkowe wydarzenia</span></div>
          </div>${slot}`,
        className: "photo",
        style: `background-image:url('${SHARED}community-wroclaw.jpeg');--dim:0%`
      };
    },

    partners(slot) {
      const [strategic, ...others] = D.partners;
      // Two rows fit under the strategic logo: up to 6 partners in 3 columns, 7-10 in 4-5.
      const cols = others.length <= 4 ? others.length : others.length <= 6 ? 3 : Math.ceil(others.length / 2);
      const rows = Math.ceil(others.length / cols);
      const logo = (p) => `<div class="logo-box"><img src="${esc(asset(p.logo))}" alt="${esc(p.name)}"></div>`;
      return {
        html: `${header("Partnerzy i patronat", "Dziękujemy za wsparcie Wroc.NET")}
          <div class="partners" style="--cols:${cols};--h:${rows > 1 ? 104 : 150}px;gap:${rows > 1 ? "40px 24px" : "52px 24px"}">
            <div class="partner strategic"><div class="kicker">${esc(strategic.role)}</div><div class="card" style="height:${rows > 1 ? 130 : 160}px">${logo(strategic)}</div></div>
            ${others.map((p) => `<div class="partner"><div class="kicker">${esc(p.role)}</div><div class="card">${logo(p)}</div></div>`).join("")}
          </div>${slot}`
      };
    },

    media(slot) {
      return {
        html: `${header("Patroni medialni", "Pomagają nam dotrzeć do Was")}
          <div class="partners media" style="--h:150px;margin-top:70px">
            ${D.media.map((p) => `<div class="partner"><div class="card"><div class="logo-box"><img src="${esc(asset(p.logo))}" alt="${esc(p.name)}"></div></div><div class="name">${esc(p.name)}</div></div>`).join("")}
          </div>${slot}`
      };
    },

    season(slot, section) {
      return {
        html: `${header(esc(section.dataset.kicker || "Sezon"), "Spotykamy się regularnie")}
          <p class="lead">${slot || `Trzeci wtorek miesiąca. Zaczynamy o ${D.meeting.time}.`}</p>
          <div class="season">
            ${D.season.map((m, i) => `<div class="${i ? "" : "today"}"><b>${shortDate(m.date)}</b><span>${i ? "" : "dzisiaj · "}${m.time}</span></div>`).join("")}
          </div>
          <div class="venue-strip card">${esc(D.venue.name)} · ${esc(D.venue.address.split(",")[0])}</div>`
      };
    },

    venue(slot) {
      return {
        html: `${header("Nasze miejsce", esc(D.venue.name))}
          <p class="lead">${esc(D.venue.address)}</p>
          <div style="margin-top:56px">${slot}</div>`
      };
    },

    "speaker-call"(slot) {
      return {
        html: `${header("wrocnet.org", "Masz temat? Zostań prelegentem")}
          <div class="split">
            <img class="shot" src="${SHARED}wrocnet-zostan-prelegentem.png" alt="Strona Zostań prelegentem">
            <div class="aside" style="background-image:url('${SHARED}panel-speaker.jpg')">
              <div class="kicker signal" style="font-size:22px">Masz pomysł?</div>
              <h3 style="font-size:28px;margin-top:22px">Nie musisz mieć gotowej prezentacji.</h3>
              <p style="font-size:21px;margin-top:20px">Zgłoś temat.<br>Pomożemy dalej.</p>
              <p class="violet" style="font-size:15px;font-weight:700;margin-top:44px">wrocnet.org/zostan-prelegentem/</p>
            </div>
          </div>${slot}`
      };
    },

    organizers(slot) {
      const cols = Math.max(4, Math.ceil(D.organizers.length / 2));
      return {
        html: `${header("wrocnet.org", "Poznaj organizatorów")}
          <div class="people" style="--cols:${cols}">
            ${D.organizers.map((p) => `<div>${portrait(p)}<b>${esc(p.name).replace(" ", "<br>")}</b></div>`).join("")}
          </div>
          <p class="violet center" style="margin-top:40px;font-size:17px">wrocnet.org/organizatorzy/</p>${slot}`
      };
    },

    whatsapp(slot) {
      return {
        html: `${header("Bądźmy w kontakcie", "Dołącz do społeczności na WhatsAppie")}
          <div style="display:grid;grid-template-columns:416px 1fr;gap:30px;margin-top:42px;height:416px">
            <div style="background:#fff;padding:14px"><img src="${SHARED}whatsapp-qr.png" alt="Kod QR społeczności WhatsApp" style="width:100%;height:100%"></div>
            <div class="split" style="display:block;margin:0;height:100%"><div class="aside" style="height:100%;padding:44px;background-image:url('${SHARED}panel-whatsapp.jpg')">
              <div class="kicker signal" style="font-size:21px">Zeskanuj kod</div>
              <h3 style="font-size:46px;margin-top:22px">Wrocławska<br>Grupa .NET</h3>
              <p style="font-size:23px;margin-top:26px">Ogłoszenia, rozmowy i kontakt między spotkaniami.</p>
              <p class="signal" style="font-size:17px;font-weight:700;margin-top:30px">wrocnet.org/whatsapp</p>
            </div></div>
          </div>${slot}`
      };
    },

    "after-party"(slot) {
      return {
        html: `${header("Po części oficjalnej", "Zostajemy. Bo tak trzeba.")}
          <h2 style="font-size:40px;margin-top:40px">Napoje. Rozmowy. Networking.</h2>
          <h3 class="violet" style="font-size:30px;margin-top:16px">A czasem, całkiem serio, nowa praca.</h3>
          <div style="background:var(--feature);margin-top:36px;padding:28px 32px;width:1046px;box-sizing:border-box">
            <h3 style="font-size:31px">PONOĆ NAJWIĘKSZE KARIERY ZACZYNAJĄ SIĘ<br>PRZY WSPÓLNYM STOLE, NIE NA LINKEDIN</h3>
            <p class="signal" style="font-size:18px;font-weight:700;margin-top:14px">(przynajmniej tak mówią ci, którzy zostali dłużej)</p>
          </div>
          <p class="muted" style="font-size:23px;margin-top:30px">Zostań chwilę dłużej - może właśnie tu jest Twoja następna okazja.</p>${slot}`
      };
    },

    "next-meeting"(slot) {
      const n = D.next;
      if (!n) return { html: `${header("Wkrótce", "Następne spotkanie Wroc.NET")}${slot}` };
      return {
        html: `${header(`${n.number}. spotkanie · ${longDate(n.date)} · ${n.time}`, "Następne spotkanie Wroc.NET")}
          <div class="next" style="--cols:${n.talks.length}">
            ${n.talks.map((t, i) => `<div class="card">
              <div class="kicker signal">${t.speakers.length ? `Prelekcja ${String(i + 1).padStart(2, "0")}` : "Panel"}</div>
              <h3${n.talks.length > 2 ? ' style="font-size:25px"' : ""}>${esc(t.short_title)}</h3>
              ${t.speakers.map((p) => `<div class="who">${portrait(p)}${esc(p.name)}</div>`).join("")}
            </div>`).join("")}
          </div>
          <p class="muted center" style="font-size:21px;margin-top:30px;text-transform:uppercase">${esc(D.venue.name)} · ${esc(D.venue.address.split(",")[0].replace(/^ul\. /, ""))} · wstęp bezpłatny</p>${slot}`
      };
    },

    agenda(slot, section) {
      const times = (section.dataset.times || "").split(",").map((t) => t.trim()).filter(Boolean);
      const rows = D.meeting.talks.map((t, i) => `
        <div class="row"><time>${esc(times[i] || "")}</time>
          <div><div class="who">${esc(names(t) || "Panel dyskusyjny")}</div><h3>${esc(t.title)}</h3></div>
          <div class="faces">${t.speakers.map((p) => portrait(p)).join("")}</div></div>`);
      if (section.hasAttribute("data-panel")) {
        rows.push(`<div class="row"><time>${esc(section.dataset.panel || "Potem")}</time>
          <div><div class="who">Jeśli starczy czasu</div><h3>Panel dyskusyjny: ${esc(["prelegenci", ...hostsOf(section).map((p) => p.name)].join(", ").replace(/, ([^,]*)$/, " i $1"))}</h3></div>
          <div></div></div>`);
      }
      if (times.length > D.meeting.talks.length) {
        rows.push(`<div class="row"><time>${esc(times[D.meeting.talks.length])}</time><div><div class="who">After party</div></div><div></div></div>`);
      }
      return { html: `${header(`${D.meeting.number}. spotkanie · godziny orientacyjne`, "Plan dzisiejszego spotkania")}<div class="agenda">${rows.join("")}</div>${slot}` };
    },

    talk(slot, section) {
      const t = talkAt(section);
      return {
        html: `<div class="talk-intro">
            ${t.speakers.map((p) => portrait(p)).join("")}
            <div class="who">${esc(names(t))}</div>
            <h2>${esc(t.short_title)}</h2>
            ${subtitle(t) ? `<p>${esc(subtitle(t))}</p>` : ""}${slot}
          </div>`,
        className: "photo",
        style: `background-image:url('${SHARED}community-wroclaw.jpeg');--dim:${section.dataset.dim || "70%"}`
      };
    },

    // Backdrop for a discussion panel with the evening's speakers.
    panel(slot, section) {
      const people = speakerTalks.flatMap((t) => t.speakers.map((p) => ({ ...p, talk: t.short_title })))
        .concat(hostsOf(section).map((p) => ({ ...p, talk: "Wroc.NET" })));
      // Without a photo: initials in a brand circle, so the row stays even.
      const initials = (p) => `<div class="portrait initials">${esc(p.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2))}</div>`;
      return {
        html: `<div class="panel-intro">
            <div class="kicker signal">${D.meeting.number}. spotkanie Wroc.NET</div>
            <h2>Panel dyskusyjny</h2>
            <p>Pytajcie śmiało</p>
            <div class="panel-people" style="--cols:${people.length}">
              ${people.map((p) => `<figure>${portrait(p) || initials(p)}<figcaption><b>${esc(p.name)}</b><span>${esc(p.talk)}</span></figcaption></figure>`).join("")}
            </div>${slot}
          </div>`,
        className: "photo",
        style: `background-image:url('${SHARED}community-wroclaw.jpeg');--dim:${section.dataset.dim || "70%"}`
      };
    }
  };

  document.querySelectorAll(".reveal .slides > section").forEach((section) => {
    const type = section.dataset.slide;
    let frame;
    if (type) {
      const render = slides[type];
      if (!render) throw new Error(`Unknown slide type: ${type}`);
      const result = render(section.innerHTML.trim(), section);
      section.innerHTML = "";
      frame = document.createElement("div");
      frame.className = `frame ${result.className || ""}`;
      if (result.style) frame.style.cssText = result.style;
      frame.innerHTML = result.html;
      section.appendChild(frame);
      if (result.footer === false) section.dataset.footer = "none";
      if (result.className === "cover") section.dataset.number = "none";
    } else {
      frame = section.querySelector(":scope > .frame");
    }
    if (!frame) return;
    frame.insertAdjacentHTML("afterbegin", '<div class="bar"></div>');
    if (section.dataset.footer !== "none") {
      frame.insertAdjacentHTML("beforeend", `<div class="footer">${esc(section.dataset.footer || document.body.dataset.footer || "Wroc.NET")}</div>`);
    }
  });

  // Print view for PDF export (export-pdf.sh): plain 1280x720 pages, no reveal.js.
  // Reveal's own print layout waits for animation frames that headless Chrome may not deliver.
  if (/print-pdf/.test(location.search)) {
    document.documentElement.classList.add("deck-print", "print-pdf"); // print-pdf turns off reveal.css paper print rules
    document.querySelectorAll(".reveal .slides > section").forEach((section, i) => {
      const frame = section.querySelector(":scope > .frame");
      if (frame && section.dataset.number !== "none") frame.insertAdjacentHTML("beforeend", `<div class="print-number">${i + 1}</div>`);
    });
    return;
  }

  Reveal.initialize({
    width: 1280,
    height: 720,
    margin: 0,
    center: false,
    hash: true,
    controls: false,
    slideNumber: "c",
    showSlideNumber: "all",
    transition: "fade",
    plugins: window.RevealNotes ? [RevealNotes] : []
  });
  const toggleNumber = (event) => event.currentSlide && Reveal.getRevealElement().classList.toggle("hide-number", event.currentSlide.dataset.number === "none");
  Reveal.on("ready", toggleNumber);
  Reveal.on("slidechanged", toggleNumber);
})();
