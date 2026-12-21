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
