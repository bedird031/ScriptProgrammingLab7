"use strict";

// LW12 · Interactive skill board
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
const storageKey = "bedirhan-lw12-skills-v1";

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
