const simulator = document.getElementById("simulator");
const controls = simulator.querySelector(".sim-controls");
const stage = simulator.querySelector(".sim-stage");
const scale = document.getElementById("sim-scale");
const scaleValue = document.getElementById("scale-value");
const number = new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function updatePreview() {
  const shape = controls.querySelector('input[name="shape"]:checked');
  const size = scale.valueAsNumber;
  const formattedSize = number.format(size);
  const label = shape.nextElementSibling.textContent;

  simulator.dataset.shape = shape.value;
  simulator.style.setProperty("--demo-scale", size);
  stage.setAttribute("aria-label", "Предпросмотр прицела «" + label + "»");
  scaleValue.value = formattedSize + "×";
  scale.setAttribute("aria-valuetext", "Множитель " + formattedSize);
}

controls.addEventListener("input", updatePreview);
window.addEventListener("pageshow", updatePreview);
updatePreview();
controls.hidden = false;

const sidebar = document.getElementById("sidebar");
const menuButton = document.getElementById("menu-button");
const closeButton = document.getElementById("close-menu");
const backdrop = document.getElementById("backdrop");
const main = document.getElementById("main");
const topbar = document.querySelector(".topbar");
const mobile = window.matchMedia("(max-width: 62.5rem)");
const sectionLinks = Array.from(sidebar.querySelectorAll('.section-nav a[href^="#"]'));
const sections = sectionLinks.map(link => document.querySelector(link.hash));

function setDrawer(open, returnFocus = false) {
  const visible = mobile.matches && open;
  document.body.classList.toggle("nav-open", visible);
  sidebar.inert = mobile.matches && !visible;
  main.inert = visible;
  topbar.inert = visible;
  backdrop.hidden = !visible;
  menuButton.setAttribute("aria-expanded", String(visible));

  if (visible) {
    closeButton.focus();
  } else if (returnFocus && mobile.matches) {
    menuButton.focus();
  }
}

menuButton.addEventListener("click", () => setDrawer(true));
closeButton.addEventListener("click", () => setDrawer(false, true));
backdrop.addEventListener("click", () => setDrawer(false, true));
mobile.addEventListener("change", () => setDrawer(false));
setDrawer(false);

sidebar.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link || !mobile.matches) return;
  const heading = link.hash && sections.find(section => "#" + section.id === link.hash)?.querySelector("h1, h2");
  setDrawer(false);
  if (heading) {
    heading.tabIndex = -1;
    requestAnimationFrame(() => heading.focus({ preventScroll: true }));
  }
});

document.addEventListener("keydown", event => {
  if (backdrop.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    setDrawer(false, true);
  }
  if (event.key === "Tab") {
    const focusable = sidebar.querySelectorAll("a[href], button:not([disabled])");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

let activeSection = sectionLinks.findIndex(link => link.hasAttribute("aria-current"));
let checkScheduled = false;

function updateActiveSection() {
  checkScheduled = false;
  const marker = window.innerHeight * .37;
  let current = 0;
  for (let index = 1; index < sections.length; index++) {
    if (sections[index].getBoundingClientRect().top <= marker) current = index;
  }
  if (current === activeSection) return;
  if (activeSection >= 0) sectionLinks[activeSection].removeAttribute("aria-current");
  sectionLinks[current].setAttribute("aria-current", "location");
  activeSection = current;
}

function scheduleSectionCheck() {
  if (checkScheduled) return;
  checkScheduled = true;
  requestAnimationFrame(updateActiveSection);
}

window.addEventListener("scroll", scheduleSectionCheck, { passive: true });
window.addEventListener("resize", scheduleSectionCheck);
window.addEventListener("pageshow", scheduleSectionCheck);
scheduleSectionCheck();
