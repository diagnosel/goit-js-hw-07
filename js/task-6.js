function getRandomHexColor() {
  return `#${Math.floor(Math.random() * 16777215)
    .toString(16)
    .padStart(6, 0)}`;
}

const input = document.querySelector("#controls input");
const createButton = document.querySelector("[data-create]");
const destroyButton = document.querySelector("[data-destroy]");
const boxes = document.querySelector("#boxes");

createButton.addEventListener("click", () => {
  const amount = Number(input.value);

  if (!Number.isInteger(amount) || amount < 1 || amount > 100) {
    return;
  }

  destroyBoxes();
  createBoxes(amount);
  input.value = "";
});

destroyButton.addEventListener("click", destroyBoxes);

function createBoxes(amount) {
  const collection = document.createDocumentFragment();

  for (let index = 0; index < amount; index += 1) {
    const box = document.createElement("div");
    const size = 30 + index * 10;

    box.style.width = `${size}px`;
    box.style.height = `${size}px`;
    box.style.backgroundColor = getRandomHexColor();
    collection.append(box);
  }

  boxes.append(collection);
}

function destroyBoxes() {
  boxes.replaceChildren();
}
