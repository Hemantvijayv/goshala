// Load cows dynamically
if (document.getElementById("cowGallery")) {
  fetch("/api/cows")
    .then(res => res.json())
    .then(cows => {
      const gallery = document.getElementById("cowGallery");
      cows.forEach(cow => {
        const div = document.createElement("div");
        div.className = "cow";
        div.innerHTML = `
          <img src="${cow.photo}" alt="${cow.name}" width="100%">
          <h3>${cow.name}</h3>
          <p>Age: ${cow.age}</p>
          <p>Health: ${cow.health}</p>
        `;
        gallery.appendChild(div);
      });
    });
}

// Donate form
if (document.getElementById("donateForm")) {
  document.getElementById("donateForm").addEventListener("submit", async e => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const res = await fetch("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    document.getElementById("donateMessage").textContent = data.message || "Donation submitted!";
  });
}

// Events page
if (document.getElementById("eventList")) {
  fetch("/api/events")
    .then(res => res.json())
    .then(events => {
      const list = document.getElementById("eventList");
      events.forEach(event => {
        const div = document.createElement("div");
        div.className = "event";
        div.innerHTML = `
          <h3>${event.title}</h3>
          <p>${event.description}</p>
          <small>${new Date(event.date).toDateString()}</small>
        `;
        list.appendChild(div);
      });
    });
}

// Contact form
if (document.getElementById("contactForm")) {
  document.getElementById("contactForm").addEventListener("submit", async e => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    document.getElementById("contactMessage").textContent = data.message || "Message sent!";
  });
}
