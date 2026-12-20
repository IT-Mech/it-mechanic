(function () {
  var site = window.SITE;
  if (!site) return;

  var cityLine = [site.city, site.region, site.country].filter(Boolean).join(", ");
  var streetLine = [site.street, site.suburb, site.city, site.postcode]
    .filter(Boolean)
    .join(", ");
  var hasStreet = Boolean(site.street);
  var phoneHref = site.phoneTel ? "tel:" + site.phoneTel : "";
  var mailHref = site.email ? "mailto:" + site.email : "";

  setText("[data-field='name']", site.name);
  setText("[data-field='legal']", site.legalName);
  setText("[data-field='city']", site.city);
  setText("[data-field='city-line']", cityLine);
  setText("[data-field='company-number']", site.companyNumber);
  setText("[data-field='phone']", site.phoneDisplay);
  setText("[data-field='contact']", site.contactName || "us");

  document.querySelectorAll("[data-field='phone-link']").forEach(function (node) {
    if (phoneHref) node.setAttribute("href", phoneHref);
    node.setAttribute("data-contact", "phone");
    var label = node.getAttribute("data-label");
    var icon = node.querySelector(".phone-icon");
    node.textContent = label ? label + " " + site.phoneDisplay : site.phoneDisplay;
    if (icon) node.prepend(icon);
  });

  var emailRow = document.querySelector("[data-block='email']");
  if (emailRow) {
    if (site.email) {
      emailRow.hidden = false;
      var emailLink = emailRow.querySelector("a");
      if (emailLink) {
        emailLink.href = mailHref;
        emailLink.textContent = site.email;
        emailLink.setAttribute("data-contact", "email");
        if (!emailLink.getAttribute("data-contact-placement")) {
          emailLink.setAttribute("data-contact-placement", "contact");
        }
      }
    } else {
      emailRow.hidden = true;
    }
  }

  var streetBlock = document.querySelector("[data-block='street']");
  if (streetBlock) {
    streetBlock.hidden = !hasStreet;
    setText("[data-field='street']", streetLine);
  }

  var mapLink = document.querySelector("[data-field='map']");
  if (mapLink) {
    if (hasStreet) {
      mapLink.hidden = false;
      mapLink.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(streetLine + ", " + site.country);
    } else {
      mapLink.hidden = true;
    }
  }

  renderCards(document.querySelector("[data-list='services']"), site.services);
  renderCards(document.querySelector("[data-list='reasons']"), site.reasons);
  renderHours();
  closeMenuOnOutsideInteraction();
  setupAnalytics(site.analyticsId);
  trackPhoneClicks();
  setupReviewForm(site);

  function renderCards(list, items) {
    if (!list || !items) return;
    list.replaceChildren();
    items.forEach(function (item, index) {
      var card = document.createElement("article");
      card.className = "card";
      var num = document.createElement("p");
      num.className = "card-num";
      num.textContent = String(index + 1).padStart(2, "0");
      var title = document.createElement("h3");
      title.textContent = item.title;
      var text = document.createElement("p");
      text.textContent = item.text;
      card.append(num, title, text);
      list.appendChild(card);
    });
  }

  function renderHours() {
    var table = document.querySelector("[data-list='hours']");
    var status = document.querySelector("[data-field='open-status']");
    if (!site.publishHours) {
      document.querySelectorAll("[data-field='hours-note']").forEach(function (node) {
        node.hidden = false;
        node.textContent = site.hoursNote;
      });
      if (table) table.hidden = true;
      if (status) status.hidden = true;
      return;
    }
    document.querySelectorAll("[data-field='hours-note']").forEach(function (node) {
      node.hidden = true;
    });
    if (table) {
      table.hidden = false;
      table.replaceChildren();
      site.hours.forEach(function (row) {
        var item = document.createElement("div");
        item.className = "hours-row";
        var day = document.createElement("dt");
        day.textContent = row.day;
        var time = document.createElement("dd");
        time.textContent = row.open && row.close
          ? formatTime(row.open) + " – " + formatTime(row.close)
          : "Closed";
        item.append(day, time);
        table.appendChild(item);
      });
    }
    if (status) {
      var state = openState(site.hours);
      status.hidden = false;
      status.textContent = state;
      status.classList.toggle("is-open", state.indexOf("Open now") === 0);
    }
  }

  function openState(hours) {
    var parts = new Intl.DateTimeFormat("en-NZ", {
      timeZone: "Pacific/Auckland",
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());
    var weekday = part(parts, "weekday");
    var now = part(parts, "hour") + ":" + part(parts, "minute");
    var today = hours.find(function (row) { return row.day === weekday; });
    if (today && today.open && today.close && now >= today.open && now < today.close) {
      return "Open now · closes " + formatTime(today.close);
    }
    for (var offset = 1; offset <= 7; offset += 1) {
      var name = nextWeekday(weekday, offset);
      var row = hours.find(function (item) { return item.day === name; });
      if (row && row.open) {
        var when = offset === 1 ? "tomorrow" : name;
        return "Closed now · opens " + when + " " + formatTime(row.open);
      }
    }
    return "Closed now";
  }

  function nextWeekday(current, offset) {
    var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var index = days.indexOf(current);
    return days[(index + offset) % 7];
  }

  function formatTime(value) {
    var bits = value.split(":");
    var hour = Number(bits[0]);
    var minute = bits[1];
    var suffix = hour >= 12 ? "pm" : "am";
    var hour12 = hour % 12 || 12;
    return hour12 + ":" + minute + " " + suffix;
  }

  function part(parts, type) {
    var found = parts.find(function (item) { return item.type === type; });
    return found ? found.value : "";
  }

  function closeMenuOnOutsideInteraction() {
    var menu = document.querySelector(".nav-menu");
    if (!menu) return;
    document.addEventListener("click", function (event) {
      if (!menu.contains(event.target)) menu.removeAttribute("open");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") menu.removeAttribute("open");
    });
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value || "";
    });
  }

  function analyticsKind(id) {
    var value = String(id || "").trim();
    if (/^GTM-[A-Z0-9]+$/i.test(value)) return { kind: "gtm", id: value };
    if (/^G-[A-Z0-9]+$/i.test(value)) return { kind: "ga4", id: value };
    return null;
  }

  function setupAnalytics(id) {
    var config = analyticsKind(id);
    if (!config) return;

    window.dataLayer = window.dataLayer || [];

    if (config.kind === "gtm") {
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      var gtm = document.createElement("script");
      gtm.async = true;
      gtm.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(config.id);
      document.head.appendChild(gtm);
      return;
    }

    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", config.id);
    var ga = document.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(config.id);
    document.head.appendChild(ga);
  }

  function trackEvent(name, params) {
    var payload = params || {};
    var config = analyticsKind(site.analyticsId);
    if (!config) return;
    if (config.kind === "ga4" && typeof window.gtag === "function") {
      window.gtag("event", name, payload);
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, payload));
  }

  function trackPhoneClicks() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest && event.target.closest('a[href^="tel:"]');
      if (!link) return;
      trackEvent("phone_click", {
        event_category: "contact",
        event_label: link.getAttribute("data-contact-placement") || "phone",
        transport_type: "beacon"
      });
    });
  }

  function setupReviewForm(site) {
    var form = document.getElementById("security-review-form");
    if (!form) return;

    var errorBox = document.getElementById("form-error");
    var confirmBox = document.getElementById("form-confirm");
    var submitButton = form.querySelector('[type="submit"]');

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (form.company_website && form.company_website.value) return;

      var problem = validateReviewForm(form);
      if (problem) {
        showFormError(errorBox, problem);
        return;
      }

      showFormError(errorBox, "");
      var payload = reviewFormPayload(form);
      var endpoint = String(site.formEndpoint || "").trim();

      if (!endpoint) {
        showReviewConfirmation(form, confirmBox, site, false);
        return;
      }

      if (submitButton) submitButton.disabled = true;

      fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      }).then(function (response) {
        if (!response.ok) throw new Error("Form endpoint returned " + response.status);
        showReviewConfirmation(form, confirmBox, site, true);
        trackEvent("generate_lead", {
          event_category: "form",
          event_label: "security_review",
          form_destination: "endpoint"
        });
      }).catch(function () {
        if (submitButton) submitButton.disabled = false;
        showFormError(
          errorBox,
          "The form could not be sent just now. Please call " + (site.phoneDisplay || "021 152 9543") + "."
        );
      });
    });
  }

  function validateReviewForm(form) {
    var required = [
      ["fullName", "Please enter your full name."],
      ["businessName", "Please enter the business name."],
      ["workEmail", "Please enter a work email."],
      ["phone", "Please enter a phone number."],
      ["staffCount", "Please choose a staff or device count."],
      ["microsoft365", "Please say whether you use Microsoft 365."],
      ["location", "Please enter your location or region in New Zealand."],
      ["lookingFor", "Please choose what you are looking for."]
    ];

    for (var i = 0; i < required.length; i += 1) {
      var field = form.elements[required[i][0]];
      var value = field && "value" in field ? String(field.value || "").trim() : "";
      if (field && field.type !== "radio" && !value) return required[i][1];
      if (required[i][0] === "lookingFor") {
        var chosen = form.querySelector('input[name="lookingFor"]:checked');
        if (!chosen) return required[i][1];
      }
    }

    var email = String(form.workEmail.value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid work email.";
    }

    var phone = String(form.phone.value || "").replace(/[^\d+]/g, "");
    if (phone.replace(/\D/g, "").length < 8) {
      return "Please enter a valid phone number.";
    }

    return "";
  }

  function reviewFormPayload(form) {
    var lookingFor = form.querySelector('input[name="lookingFor"]:checked');
    return {
      fullName: form.fullName.value.trim(),
      businessName: form.businessName.value.trim(),
      workEmail: form.workEmail.value.trim(),
      phone: form.phone.value.trim(),
      staffCount: form.staffCount.value,
      microsoft365: form.microsoft365.value,
      location: form.location.value.trim(),
      lookingFor: lookingFor ? lookingFor.value : "",
      notes: form.notes.value.trim(),
      page: window.location.href,
      submittedAt: new Date().toISOString()
    };
  }

  function showFormError(errorBox, message) {
    if (!errorBox) return;
    if (!message) {
      errorBox.hidden = true;
      errorBox.textContent = "";
      return;
    }
    errorBox.hidden = false;
    errorBox.textContent = message;
    errorBox.focus();
  }

  function showReviewConfirmation(form, confirmBox, site, sent) {
    try {
      form.getAnimations({ subtree: true }).forEach(function (anim) {
        anim.cancel();
      });
    } catch (err) { /* Older browsers without subtree animation lookup. */ }
    form.hidden = true;
    if (!confirmBox) return;
    confirmBox.hidden = false;
    if (!sent) {
      var heading = confirmBox.querySelector("h3");
      var copy = confirmBox.querySelector("p");
      if (heading) heading.textContent = "Thanks for the details";
      if (copy) {
        copy.textContent = "";
        copy.appendChild(document.createTextNode("Online submissions are not connected yet. Please call Anton on "));
        var link = document.createElement("a");
        link.href = "tel:" + (site.phoneTel || "+64211529543");
        link.setAttribute("data-contact", "phone");
        link.setAttribute("data-contact-placement", "confirm");
        link.textContent = site.phoneDisplay || "021 152 9543";
        copy.appendChild(link);
        copy.appendChild(document.createTextNode(" and we will take it from there."));
      }
    }
    confirmBox.focus();
  }
})();
