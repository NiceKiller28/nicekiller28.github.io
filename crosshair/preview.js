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
