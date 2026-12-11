const tariffs = JSON.parse(document.querySelector('#price-data').textContent);
const form = document.querySelector('#calculator-form');
const quotePanel = document.querySelector('.quote-panel');
const quoteLines = document.querySelector('#quote-lines');
const quoteTotal = document.querySelector('#quote-total');
const quoteSize = document.querySelector('#quote-size');
const quoteError = document.querySelector('#quote-error');
const quoteSubmit = document.querySelector('#quote-submit');
const quoteStatus = document.querySelector('#quote-status');
const money = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: tariffs.currency,
  maximumFractionDigits: 0,
});

function fillSelect(name, options, selected) {
  const select = form.elements[name];
  for (const [value, item] of Object.entries(options)) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = item.label;
    select.append(option);
  }
  select.value = selected;
}

fillSelect('color', tariffs.colors, 'anthracite');
fillSelect('surface', tariffs.surfaces, 'smooth');
fillSelect('drive', tariffs.drives, 'standard');
fillSelect('delivery', tariffs.delivery, 'spb');
document.querySelector('#quote-version').textContent = tariffs.version;

function makeLine(label, amount) {
  const row = document.createElement('div');
  const name = document.createElement('span');
  const price = document.createElement('strong');
  name.textContent = label;
  price.textContent = money.format(amount);
  row.append(name, price);
  return row;
}

function updateQuote() {
  const fields = form.elements;
  const width = fields.width.valueAsNumber;
  const height = fields.height.valueAsNumber;
  const validSize = Number.isInteger(width) && width >= 2000 && width <= 6000
    && Number.isInteger(height) && height >= 1800 && height <= 3500;
  const validOptions = Object.hasOwn(tariffs.colors, fields.color.value)
    && Object.hasOwn(tariffs.surfaces, fields.surface.value)
    && Object.hasOwn(tariffs.drives, fields.drive.value)
    && Object.hasOwn(tariffs.delivery, fields.delivery.value);

  quoteStatus.textContent = '';
  quoteLines.replaceChildren();
  if (!validSize || !validOptions) {
    quoteSize.textContent = 'Проверьте размеры';
    quoteTotal.textContent = '—';
    quoteError.textContent = 'Укажите размеры: ширина 2000–6000 мм, высота 1800–3500 мм.';
    quoteSubmit.disabled = true;
    return false;
  }

  quoteError.textContent = '';
  quoteSize.textContent = `${width} × ${height} мм`;
  const items = [
    [`Полотно и система · ${width} × ${height} мм`, tariffs.base + Math.round(width * height * tariffs.perSquareMeter / 1000000)],
    [tariffs.colors[fields.color.value].label, tariffs.colors[fields.color.value].price],
    [tariffs.surfaces[fields.surface.value].label, tariffs.surfaces[fields.surface.value].price],
    [tariffs.drives[fields.drive.value].label, tariffs.drives[fields.drive.value].price],
    [fields.installation.checked ? 'Стандартный монтаж' : 'Без монтажа', fields.installation.checked ? tariffs.installation : 0],
    [tariffs.delivery[fields.delivery.value].label, tariffs.delivery[fields.delivery.value].price],
  ];
  const total = items.reduce((sum, item) => sum + item[1], 0);
  quoteLines.replaceChildren(...items.map(([label, amount]) => makeLine(label, amount)));
  quoteTotal.textContent = money.format(total);
  quoteSubmit.disabled = false;
  quotePanel.classList.remove('is-updated');
  requestAnimationFrame(() => quotePanel.classList.add('is-updated'));
  return true;
}

form.addEventListener('input', updateQuote);
form.addEventListener('change', updateQuote);
form.addEventListener('submit', event => event.preventDefault());
quoteSubmit.addEventListener('click', () => {
  if (updateQuote()) {
    quoteStatus.textContent = 'Заявка отправлена';
  }
});
updateQuote();
