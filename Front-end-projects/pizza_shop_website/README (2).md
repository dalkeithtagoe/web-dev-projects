# Tagoe's Little Pizza Shop Website 🍕

A responsive three-page website for a pizza shop in Accra. Customers can browse the menu, find a branch, check opening hours, contact the shop, and place an order online.

**Built with:** HTML5, CSS3, JavaScript (ES6)

<!-- Add a screenshot: ![Home page](screenshots/home.png) -->
<!-- Add your live link: [Live demo](https://your-link-here) -->

---

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home page: shop introduction, mission and services, branch list, full food menu and the online order form. |
| `hours.html` | Weekly working hours table, employee notice and customer notice. |
| `contacts.html` | About the owner, phone numbers and a contact form. |
| `style.css` | Shared styling for all three pages. |
| `script.js` | Mobile menu (all pages) and the ordering system (home page). |
| `img/` | Images and favicons. |

---

## Features

### Website
- Responsive layout that adapts to phones, tablets and desktops.
- Mobile hamburger menu that collapses the navigation on small screens.
- Full menu with pizza sizes, signature specials, sides and drinks, with prices in GH₵.
- Four branch listings (Spintex, Osu, Tema, Teshie) with tap-to-call links.
- Working hours table using `<table>` and `<time>` elements, with expandable questions built from `<details>` and `<summary>`.
- Contact form with grouped sections (`fieldset` and `legend`), required fields, email and phone validation, and a favourite pizza checklist.

### Online ordering system
- Choose a pizza flavour, size and quantity.
- Add sides and drinks with quantity inputs.
- Live order list with a Remove button for each item.
- Order total in GH₵ that updates automatically.
- Pickup or delivery option (the address field only appears for delivery).
- Validation for name, phone number (10 digits starting with 0) and delivery address.
- Generates an order number and a formatted order summary, then opens WhatsApp with the order ready to send to the shop.

---

## How each technology is used

### HTML
- Structures all three pages using semantic elements: `header`, `nav`, `main`, `section`, `article`, `figure`, `aside` and `footer`.
- Builds the forms with `label`, `input`, `select`, `textarea` and `fieldset`, so every field is clearly labelled.
- Uses built-in validation attributes such as `required`, `type="email"`, `type="tel"` and `pattern`.

### CSS
- Uses **CSS variables** (`--primary`, `--yellow`, `--dark` and others) for a consistent red and yellow theme.
- Uses the **Poppins** font from Google Fonts.
- Uses **Flexbox** for the navigation and menu rows, and **Grid** for the menu cards and branch list.
- Uses **media queries** at 900px, 700px and 400px so the layout adapts to smaller screens.
- Uses `rem` units so text and spacing scale consistently.

### JavaScript
- **Mobile menu:** adds a "☰ Menu" button on screens 700px wide or less, and shows or hides the navigation links when it is tapped.
- **Ordering system:** handles the cart, live totals, validation and the WhatsApp order message (explained below).

---

## How the ordering system works

1. **Data:** prices live in a `PIZZA_PRICES` object and an `EXTRAS` list at the top of `script.js`, so they are easy to change.
2. **Cart:** the cart is a JavaScript object. Each item is stored by name with a price and a quantity, for example `"Meat Lovers (Large)": { price: 88, qty: 2 }`.
3. **Events:** event listeners react to clicks and input changes, such as pressing "Add pizza to order", changing a side's quantity, or removing an item.
4. **Rendering:** a `render()` function rebuilds the order list using DOM manipulation and recalculates the total every time the cart changes.
5. **Validation:** when the customer presses "Place order", the script checks that the cart is not empty, then uses the browser's built-in form validation for the customer details.
6. **Order message:** the script builds a text summary (order number, name, phone, branch, pickup or delivery, items, total and notes). It encodes the summary into a `wa.me` link, so the order opens in WhatsApp ready to send.

---

## Customising it

At the top of `script.js`:

```javascript
const SHOP_WHATSAPP = '233208413823';   // country code first, no + or leading 0
const PIZZA_PRICES = { 'Small': 44, 'Medium': 66, 'Large': 88, 'Extra Large': 110 };
const EXTRAS = [
  { name: 'Mac & Cheese', price: 35 },
  { name: 'Fanta', price: 10 },
  // add or remove items here
];
```

Change the shop number, pizza prices, or the list of sides and drinks here. If you change a price, also update the menu cards in `index.html` so they match.

---

## Running it locally

1. Download or clone the repository.
2. Keep `index.html`, `hours.html`, `contacts.html`, `style.css`, `script.js` and the `img/` folder together.
3. Open `index.html` in your browser. No installation or build step is needed.

---

## What I learned

- Structuring a multi-page site with shared styling.
- Building a responsive layout with Flexbox, Grid and media queries.
- Managing state (the cart) in JavaScript and keeping the page in sync with it.
- Using DOM manipulation and event handling to update the page without reloading.
- Validating form input on the client side.
- Building a link that passes data to another app (WhatsApp).

## Known limitations

- Orders are **not stored on a server**. They are sent through WhatsApp, so there is no order history.
- The contact form submits to `httpbin.org`, a test service, so messages are not delivered to the shop.

## Planned improvements

- Add a back-end and database (Node.js and Express) to save orders and messages.
- Add an order history and status page.
- Connect the contact form to a real email service.
