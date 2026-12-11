const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage blocked: the page still works, just without saving */
    }
  },
};

/* ---------- Classes page: "Book" buttons ---------- */
document.querySelectorAll("[data-book]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const bookings = store.get("fz-bookings", []);
    const { class: name, time } = btn.dataset;
    const exists = bookings.some((b) => b.name === name && b.time === time);
    if (!exists) {
      bookings.push({ id: Date.now(), name, time });
      store.set("fz-bookings", bookings);
    }
    /* the link then opens booking.html */
  });
});

/* ---------- Membership page: remember the chosen plan ---------- */
document.querySelectorAll("[data-plan]").forEach((btn) => {
  btn.addEventListener("click", () => {
    store.set("fz-plan", { plan: btn.dataset.plan, price: btn.dataset.price });
  });
});

/* ---------- My Booking page: draw + cancel bookings ---------- */
const bookingList = document.querySelector("[data-bookings]");
if (bookingList) {
  const addCard = bookingList.querySelector(".booking-add");

  /* first visit only: start with the two bookings from the design */
  let bookings = store.get("fz-bookings", null);
  if (bookings === null) {
    bookings = [
      { id: 1, name: "Spinning", time: "2:00 PM" },
      { id: 2, name: "Yoga", time: "8:00 AM" },
    ];
    store.set("fz-bookings", bookings);
  }

  const render = () => {
    bookingList.querySelectorAll(".booking-card").forEach((c) => c.remove());

    bookings.forEach((b) => {
      const card = document.createElement("article");
      card.className = "booking-card";

      const title = document.createElement("h2");
      title.textContent = b.name;

      const time = document.createElement("p");
      time.className = "time";
      time.textContent = b.time;

      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "btn-dark";
      cancel.textContent = "Cancel";
      cancel.addEventListener("click", () => {
        bookings = bookings.filter((x) => x.id !== b.id);
        store.set("fz-bookings", bookings);
        render();
      });

      card.append(title, time, cancel);
      bookingList.insertBefore(card, addCard);
    });
  };

  render();
}

/* ---------- Enter your info page: save the form ---------- */
const infoForm = document.querySelector("[data-info-form]");
if (infoForm) {
  const status = document.querySelector("[data-form-status]");
  const planNote = document.querySelector("[data-selected-plan]");

  const chosen = store.get("fz-plan", null);
  if (chosen && planNote) {
    planNote.textContent = `Selected plan: ${chosen.plan} (${chosen.price})`;
  }

  /* refill the form if the person saved it before */
  const saved = store.get("fz-member", null);
  if (saved) {
    infoForm.elements.name.value = saved.name || "";
    infoForm.elements.phone.value = saved.phone || "";
    infoForm.elements.age.value = saved.age || "";
  }

  infoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = {
      name: infoForm.elements.name.value.trim(),
      phone: infoForm.elements.phone.value.trim(),
      age: Number(infoForm.elements.age.value),
      plan: chosen ? chosen.plan : null,
    };

    if (!/^[+\d][\d\s-]{6,}$/.test(data.phone)) {
      status.textContent = "Enter a valid phone number, for example 0791234567.";
      status.className = "form-status error";
      infoForm.elements.phone.focus();
      return;
    }

    store.set("fz-member", data);
    status.textContent = `Subscription saved. Welcome, ${data.name}!`;
    status.className = "form-status ok";
    setTimeout(() => { window.location.href = "index.html"; }, 1500);
  });
}
