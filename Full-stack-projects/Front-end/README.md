# GridWatch GH

GridWatch GH is a community website for sharing electricity updates, checking local power reports and reading simple electricity safety tips.

## Main pages

- `index.html` – homepage and links to the other pages.
- `auth.html` – registration and login forms.
- `dashboard.html` – shows and updates the signed-in demo user's profile.
- `reports.html` – lets visitors submit, search, filter and confirm power reports.
- `guides.html` – shares electricity safety tips and lets visitors bookmark guides.
- `admin.html` – shows demo statistics, verifies or removes reports and publishes advisories.

## Supporting files

- `css/style.css` – styles the pages using one shared stylesheet.
- `js/main.js` – handles the forms, browser storage, reports, bookmarks and admin actions.
- `images/logo.svg` – the GridWatch GH logo. It is the only image used on the web pages.

## Open the project

1. Extract the ZIP file.
2. Open the `GridWatch-GH` folder in Visual Studio Code.
3. Open `index.html` with Live Server.
4. Create a demo account and try the pages.

## Important

This is a frontend demonstration. It stores information in the browser using `localStorage`. It is not secure authentication and does not connect to Node.js or PostgreSQL yet.

For the final system, connect the forms to your backend API, store data in PostgreSQL, hash passwords securely on the server and protect admin routes with server-side role checks.

## AI use and reflection

AI assistance was used to help scaffold and explain parts of the frontend. The developer should test, edit and understand the code.

Reflection: Add a short note about one issue you found while testing, how you fixed it and one design choice you made yourself.
