
const SHOP_WHATSAPP = '233208413823'; 
const PIZZA_PRICES = { 'Small': 44, 'Medium': 66, 'Large': 88, 'Extra Large': 110 };
const EXTRAS = [
  { name: 'Mac & Cheese', price: 35 },
  { name: 'Fresh Salad', price: 40 },
  { name: 'French Fries', price: 35 },
  { name: 'Fanta', price: 10 },
  { name: 'Coke', price: 10 },
  { name: 'Pina Colada', price: 20 },
  { name: 'Orange Juice', price: 10 },
  { name: 'Pineapple Juice', price: 10 }
];

/* Responsivity for all web pagges */
(function () {
  const links = document.querySelectorAll('.nav-menu a');
  if (links.length === 0) return;

  const menuBox = links[0].parentElement;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.textContent = '☰ Menu';
  toggle.style.cssText =
    'width:100%;padding:1rem;border:none;border-radius:25px;' +
    'background:#C62828;color:#fff;font:inherit;font-weight:700;cursor:pointer;';
  menuBox.insertBefore(toggle, links[0]);

  let open = false;

  function updateMenu() {
    const isMobile = window.innerWidth <= 700;
    toggle.style.display = isMobile ? 'block' : 'none';
    links.forEach(function (link) {
      link.style.display = isMobile && !open ? 'none' : '';
    });
  }

  toggle.addEventListener('click', function () { open = !open; updateMenu(); });
  links.forEach(function (link) {
    link.addEventListener('click', function () { open = false; updateMenu(); });
  });
  window.addEventListener('resize', updateMenu);
  updateMenu();
})();

(function () {
  const form = document.getElementById('order-form');
  if (!form) return;

  const orderList = document.getElementById('order-list');
  const emptyNote = document.getElementById('empty-note');
  const totalEl = document.getElementById('order-total');
  const messageEl = document.getElementById('order-message');
  const extrasList = document.getElementById('extras-list');
  const typeSelect = document.getElementById('cust-type');
  const addressBox = document.getElementById('address-box');
  const addressInput = document.getElementById('cust-address');

  // Build the add to cart section }
  let cart = {};
  const extraInputs = {};

  function money(n) { return 'GH₵' + n; }

  function showMessage(text, isError) {
    messageEl.hidden = false;
    messageEl.textContent = text;
    messageEl.style.borderLeftColor = isError ? '#C62828' : '#2E7D32';
  }

  /* Build the sides & drinks rows */
  EXTRAS.forEach(function (item) {
    const li = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = item.name + ' (' + money(item.price) + ')';

    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.max = '20';
    input.value = '0';
    input.className = 'form-input';
    input.style.cssText = 'width:8rem;margin:0;';
    input.setAttribute('aria-label', item.name + ' quantity');

    input.addEventListener('input', function () {
      const qty = Math.max(0, Math.min(20, parseInt(input.value, 10) || 0));
      if (qty === 0) { delete cart[item.name]; }
      else { cart[item.name] = { price: item.price, qty: qty }; }
      render();
    });

    extraInputs[item.name] = input;
    li.appendChild(label);
    li.appendChild(input);
    extrasList.appendChild(li);
  });

  /* Add pizza */
  document.getElementById('add-pizza').addEventListener('click', function () {
    const flavour = document.getElementById('pizza-flavour').value;
    const size = document.getElementById('pizza-size').value;
    const qty = Math.max(1, Math.min(20, parseInt(document.getElementById('pizza-qty').value, 10) || 1));
    const name = flavour + ' (' + size + ')';

    if (cart[name]) { cart[name].qty = Math.min(20, cart[name].qty + qty); }
    else { cart[name] = { price: PIZZA_PRICES[size], qty: qty }; }

    document.getElementById('pizza-qty').value = 1;
    messageEl.hidden = true;
    render();
  });

  /* Show the cart */
  function render() {
    orderList.innerHTML = '';
    let total = 0;
    const names = Object.keys(cart);

    names.forEach(function (name) {
      const item = cart[name];
      const subtotal = item.price * item.qty;
      total += subtotal;

      const li = document.createElement('li');
      li.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;';

      const text = document.createElement('span');
      text.textContent = item.qty + ' × ' + name + ' — ' + money(subtotal);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.className = 'btn-reset';
      remove.style.margin = '0';
      remove.addEventListener('click', function () {
        delete cart[name];
        if (extraInputs[name]) extraInputs[name].value = 0;
        render();
      });

      li.appendChild(text);
      li.appendChild(remove);
      orderList.appendChild(li);
    });

    emptyNote.hidden = names.length > 0;
    totalEl.textContent = money(total);
    return total;
  }

  /* Pickup / delivery */
  typeSelect.addEventListener('change', function () {
    const delivery = typeSelect.value === 'Delivery';
    addressBox.hidden = !delivery;
    addressInput.required = delivery;
  });

  /* Clear order */
  function clearAll() {
    cart = {};
    Object.keys(extraInputs).forEach(function (n) { extraInputs[n].value = 0; });
    render();
  }
  document.getElementById('clear-order').addEventListener('click', function () {
    clearAll();
    form.reset();
    addressBox.hidden = true;
    messageEl.hidden = true;
  });

  /* Place order */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (Object.keys(cart).length === 0) {
      showMessage('Your order is empty. Add at least one item first.', true);
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const total = render();
    const name = document.getElementById('cust-name').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const branch = document.getElementById('cust-branch').value;
    const type = typeSelect.value;
    const address = addressInput.value.trim();
    const notes = document.getElementById('cust-notes').value.trim();
    const orderNo = 'TLP-' + String(Date.now()).slice(-6);

    const lines = Object.keys(cart).map(function (n) {
      return '- ' + cart[n].qty + ' x ' + n + ' = ' + money(cart[n].price * cart[n].qty);
    });

    const summary =
      'New order ' + orderNo + '\n' +
      'Name: ' + name + '\n' +
      'Phone: ' + phone + '\n' +
      'Branch: ' + branch + '\n' +
      'Type: ' + type + (type === 'Delivery' ? ' to ' + address : '') + '\n\n' +
      lines.join('\n') + '\n\n' +
      'Total: ' + money(total) +
      (notes ? '\nNotes: ' + notes : '');

    // Show confirmation messag and sends the order to the shop on WhatsApp
    messageEl.hidden = false;
    messageEl.style.borderLeftColor = '#2E7D32';
    messageEl.textContent = 'Thank you, ' + name + '! Your order ' + orderNo +
      ' (' + money(total) + ') is ready. Tap the button to send it to the shop. ';

    const send = document.createElement('a');
    send.href = 'https://wa.me/' + SHOP_WHATSAPP + '?text=' + encodeURIComponent(summary);
    send.target = '_blank';
    send.rel = 'noopener';
    send.className = 'btn';
    send.textContent = 'Send order on WhatsApp';
    messageEl.appendChild(document.createElement('br'));
    messageEl.appendChild(send);
    messageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    clearAll();
    form.reset();
    addressBox.hidden = true;
  });

  render();
})();
