const flavours = {
  original: { image: 'img/pepsi001.png', name: 'Pepsi Original', description: 'The original Pepsi. Bold cola taste, unmistakable refreshment.' },
  diet: { image: 'img/pepsi002.png', name: 'Diet Pepsi', description: 'Light, crisp and refreshing. Enjoy the taste of Diet Pepsi.' },
  zero: { image: 'img/pepsi003.png', name: 'Pepsi Zero Sugar', description: 'Bold Pepsi taste. Zero sugar.' }
};
const stage = document.querySelector('#stage');
const product = document.querySelector('#product');
const description = document.querySelector('#description');
const buttons = [...document.querySelectorAll('[data-choice]')];
let request = 0;
buttons.forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.choice;
  if (stage.dataset.flavour === key) { request++; return; }
  const flavour = flavours[key];
  const current = ++request;
  const image = new Image();
  image.onload = () => {
    if (current !== request) return;
    stage.dataset.flavour = key;
    product.src = flavour.image;
    product.alt = flavour.name + ' can';
    description.textContent = flavour.description;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    product.classList.remove('enter');
    void product.offsetWidth;
    product.classList.add('enter');
  };
  image.onerror = () => {
    if (current === request) description.textContent = 'Unable to load this flavour. Please try again.';
  };
  image.src = flavour.image;
}));
