"use strict";

// LW11 · Contact form
const form = document.querySelector("#feedback-form");
const inputs = Array.from(form.querySelectorAll("input"));
const submitButton = form.querySelector('button[type="submit"]');
const output = document.querySelector("#form-output");

const labels = {
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  phone: "Phone number",
  address: "Address",
  clarity: "CV clarity",
  graphs: "MATLAB graphs",
  navigation: "Navigation"
};

// Keep eight local digits. Accept both local and international input.
function formatPhone(value) {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("370")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  } else if (digits === "3" || digits === "37") {
    return digits;
  }

  digits = digits.slice(0, 8);
  if (!digits) {
    return "";
  }

  const firstGroup = digits.slice(0, 3);
  const lastGroup = digits.slice(3);
  return "+370 " + firstGroup + (lastGroup ? " " + lastGroup : "");
}

function validationMessage(input) {
  const value = input.value;

  if (input.validity.badInput) {
    return "Enter a whole number from 1 to 10.";
  }

  if (!value.trim()) {
    return "This field is required.";
  }

  if (input.name === "firstName" || input.name === "lastName") {
    if (!/^\p{L}+$/u.test(value)) {
      return "Use letters only.";
    }
  }

  if (input.type === "email") {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (input.validity.typeMismatch || !emailPattern.test(value)) {
      return "Enter a valid email address.";
    }
  }

  if (input.type === "tel" && !/^\+370 6\d{2} \d{5}$/.test(value)) {
    return "Use the format +370 6xx xxxxx.";
  }

  if (input.type === "number") {
    const score = Number(value);
    if (!Number.isInteger(score) || score < 1 || score > 10) {
      return "Enter a whole number from 1 to 10.";
    }
  }

  return "";
}

function validateField(input) {
  const message = validationMessage(input);
  const error = document.getElementById(input.id + "-error");

  error.textContent = message;
  input.setAttribute("aria-invalid", String(message !== ""));
  submitButton.disabled = inputs.some(field => validationMessage(field) !== "");
}

for (const input of inputs) {
  input.addEventListener("input", () => {
    if (input.type === "tel") {
      input.value = formatPhone(input.value);
    }

    validateField(input);
  });

  input.addEventListener("blur", () => validateField(input));
}

function showLine(label, value) {
  const line = document.createElement("p");
  line.textContent = label + ": " + value;
  output.append(line);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  inputs.forEach(validateField);

  if (submitButton.disabled) {
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  data.clarity = Number(data.clarity);
  data.graphs = Number(data.graphs);
  data.navigation = Number(data.navigation);
  console.log(data);

  output.replaceChildren();
  for (const [field, value] of Object.entries(data)) {
    showLine(labels[field], value);
  }

  const average = (data.clarity + data.graphs + data.navigation) / 3;
  const fullName = data.firstName + " " + data.lastName;
  showLine(fullName, Number(average.toFixed(2)));
});

form.addEventListener("reset", () => {
  output.replaceChildren();
  for (const input of inputs) {
    input.removeAttribute("aria-invalid");
    document.getElementById(input.id + "-error").textContent = "";
  }
  submitButton.disabled = true;
});

// LW12 · Each object represents one of the seven skills in LW10.
const skills = [
  {
    name: "HTML Page Structure",
    status: "Completed",
    xp: 40
  },
  {
    name: "CSS Layout and Styling",
    status: "Completed",
    xp: 60
  },
  {
    name: "JavaScript DOM Manipulation",
    status: "In Progress",
    xp: 50
  },
  {
    name: "MATLAB Signal Processing",
    status: "In Progress",
    xp: 60
  },
  {
    name: "KiCad Schematic Design",
    status: "In Progress",
    xp: 50
  },
  {
    name: "Responsive Interface Testing",
    status: "Planned",
    xp: 40
  },
  {
    name: "PCB Layout Design",
    status: "Planned",
    xp: 60
  }
];

const statuses = ["Planned", "In Progress", "Completed"];
const storageKey = "bedirhan-cv-skills-v1";

function saveSkills() {
  const saved = {};
  for (const skill of skills) {
    saved[skill.name] = skill.status;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    console.warn("Skill changes could not be saved in this browser.");
  }
}

function restoreSkills() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) {
      return;
    }

    for (const skill of skills) {
      if (statuses.includes(saved[skill.name])) {
        skill.status = saved[skill.name];
      }
    }
  } catch {
    console.warn("The board will use its original skill settings.");
  }
}

function getLevel(xp) {
  if (xp >= 300) {
    return { number: 4, rank: "Professional", start: 300, next: null };
  }
  if (xp >= 150) {
    return { number: 3, rank: "Specialist", start: 150, next: 300 };
  }
  if (xp >= 50) {
    return { number: 2, rank: "Trainee", start: 50, next: 150 };
  }
  return { number: 1, rank: "Beginner", start: 0, next: 50 };
}

function updateProgress() {
  const completed = skills.filter(skill => skill.status === "Completed");
  const xp = completed.reduce((sum, skill) => sum + skill.xp, 0);
  const total = skills.reduce((sum, skill) => sum + skill.xp, 0);
  const level = getLevel(xp);
  const completion = (completed.length / skills.length * 100).toFixed(1);

  // The bar measures progress within the current level.
  let progress = 100;
  if (level.next !== null) {
    const levelSize = level.next - level.start;
    progress = Math.round((xp - level.start) / levelSize * 100);
  }

  document.querySelector("#xp-total").textContent = `${xp} / ${total} XP`;
  document.querySelector("#level").textContent =
    `Level ${level.number} — ${level.rank}`;
  document.querySelector("#stats").textContent =
    `${skills.length} total skills · ${completed.length}/${skills.length} completed` +
    ` · ${completion}% complete`;

  document.querySelector("#xp-bar").style.width = progress + "%";
  document.querySelector(".xp-track").setAttribute("aria-valuenow", progress);
  document.querySelector("#progress-label").textContent =
    level.next === null ? "100% · Maximum level" : progress + "% to next level";
}

function moveCard(card, skill) {
  const column = document.querySelector(`.skill-cards[data-status="${skill.status}"]`);
  card.querySelector("p").textContent = `${skill.status} · ${skill.xp} XP`;
  column.append(card);
}

function renderSkills() {
  for (const skill of skills) {
    const card = document.createElement("article");
    card.className = "skill-card";

    const heading = document.createElement("h4");
    heading.textContent = skill.name;
    const details = document.createElement("p");
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Status for " + skill.name);

    for (const status of statuses) {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      select.append(option);
    }

    select.value = skill.status;
    select.addEventListener("change", () => {
      skill.status = select.value;
      moveCard(card, skill);
      updateProgress();
      saveSkills();
      select.focus({ preventScroll: true });
    });

    card.append(heading, details, select);
    moveCard(card, skill);
  }
}

restoreSkills();
renderSkills();
updateProgress();
