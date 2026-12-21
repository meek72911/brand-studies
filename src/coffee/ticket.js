const get = selector => document.querySelector(selector);
const groups = [...document.querySelectorAll('fieldset')];
const drinks = {
  'Flat white': ['A double ristretto under a silky layer of microfoam.', 180, '#c67a32'],
  'Latte': ['Our mellow house espresso with a long pour of milk.', 280, '#d9a662'],
  'Mocha': ['Bittersweet dark chocolate whisked into a double shot.', 240, '#713d25']
};
const lines = new Map();
const currency = amount => '₹' + amount.toLocaleString('en-IN');

function selection() {
  const selected = groups.map(group => group.querySelector('[aria-pressed=true]'));
  const [base, milk, temp] = selected.map(item => item.firstChild.textContent.trim());
  const price = selected.reduce((sum, item) => sum + Number(item.dataset.price), 0);
  const [notes, ml, colour] = drinks[base];
  const drink = temp + ' ' + base.toLowerCase();
  return {name: drink + ' · ' + milk, drink, milk, price, temp, notes, ml, colour};
}

function mix() {
  const {drink, milk, ml, price, notes, temp, colour} = selection();
  get('#drink').textContent = drink;
  get('#recipe').textContent = milk + ' · ' + ml + ' ml';
  get('#total').textContent = currency(price);
  get('#flavour').textContent = notes;
  get('#notice').textContent = '';
  get('.preview').classList.toggle('cold', temp === 'Iced');
  get('.cup').style.setProperty('--brew', colour);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    get('.cup').animate([
      {transform:'rotate(0)'}, {transform:'translateY(-12px) rotate(10deg)'}, {transform:'rotate(-4deg)'}, {transform:'rotate(0)'}
    ], {duration:420});
  }
}

groups.forEach(group => group.addEventListener('click', event => {
  const choice = event.target.closest('button');
  if (!choice) return;
  group.querySelector('[aria-pressed=true]').setAttribute('aria-pressed', 'false');
  choice.setAttribute('aria-pressed', 'true');
  mix();
}));

function draw() {
  const items = get('#items');
  items.replaceChildren();
  let total = 0;
  let count = 0;
  for (const line of lines.values()) {
    const {name, qty, price, ml} = line;
    total += price * qty;
    count += qty;
    const row = document.createElement('div');
    row.className = 'row';
    const title = document.createElement('div');
    title.textContent = name;
    const amount = document.createElement('span');
    amount.textContent = ml + ' ml · ' + currency(price * qty);
    title.append(amount);
    const adjust = document.createElement('div');
    adjust.className = 'qty';
    function change(delta) {
      const button = document.createElement('button');
      button.setAttribute('aria-label', (delta > 0 ? 'Add one ' : 'Remove one ') + name);
      button.textContent = delta > 0 ? '+' : '−';
      button.addEventListener('click', () => {
        const index = [...items.children].indexOf(row);
        line.qty += delta;
        if (!line.qty) lines.delete(name);
        get('#notice').textContent = '';
        draw();
        const match = items.children[index] || items.lastElementChild;
        const target = match?.querySelector(delta > 0 ? 'button:last-child' : 'button:first-child');
        (target || get('#add')).focus();
      });
      return button;
    }
    adjust.append(change(-1), String(qty), change(1));
    row.append(title, adjust);
    items.append(row);
  }
  if (!count) items.textContent = 'Choose a drink to get started.';
  get('#counter').textContent = count;
  get('#sum').textContent = currency(total);
  get('#save').disabled = !count;
  get('#basket').style.position = count && get('#basket').offsetHeight > innerHeight - 50 ? 'static' : '';
}
get('#add').addEventListener('click', () => {
  const drink = selection();
  const line = lines.get(drink.name) || {...drink, qty:0};
  line.qty++;
  lines.set(line.name, line);
  draw();
  get('#notice').innerHTML = 'Added to ticket. <a href="#basket">Review picks ↓</a>';
});
get('#save').addEventListener('click', () => {
  const text = ['Skipshot · Coffee on wheels', 'Sample ticket · No order or payment', ''];
  for (const {name, qty, ml, price} of lines.values()) {
    text.push(qty + ' × ' + name + ' · ' + ml + ' ml @ ' + currency(price) + ' = ' + currency(price * qty));
  }
  text.push('', 'Total ' + get('#sum').textContent);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text.join('\n')], {type:'text/plain;charset=utf-8'}));
  link.download = 'Skipshot-ticket.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
});
draw();
