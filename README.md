# To-Do List App with API Integration

A responsive task manager built with HTML, CSS and JavaScript. The application lets users manage their own tasks and request useful daily task suggestions from a JSON endpoint hosted on the same server.

## Features

- Add new tasks.
- Edit and delete tasks.
- Mark tasks as completed.
- Filter tasks: All, Active and Completed.
- View total, completed and remaining task counters.
- Save tasks in browser `localStorage`.
- Request a random useful daily task from the server.
- Clearly mark server-provided tasks with the `API TASK` label.
- Responsive layout for desktop and mobile screens.

## API integration

The project uses the `daily-tasks.json` file as a simple read-only JSON API endpoint.

Request:
```js
const response = await fetch("./daily-tasks.json");
const data = await response.json();
```

The server returns an object containing a `tasks` array. JavaScript randomly selects one item from this server response and adds it to the user's task list.

This is a static JSON API hosted with the website (for example, by GitHub Pages). It uses a real HTTP GET request and a server response. It does not create or update records on the server. User-created tasks and completion states are saved locally in the browser with `localStorage`.

## Project structure

```text
todo-list-api/
├── index.html
├── style.css
├── script.js
├── daily-tasks.json
├── favicon.svg
└── README.md
```

## Run locally

Because the app uses `fetch()` to request a JSON file, open it through a local web server rather than directly as a `file://` page.

### Option 1: VS Code Live Server

1. Open the project folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not installed.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

### Option 2: Python

If Python is installed, open a terminal in the project folder and run:

```bash
python -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

## Publish with GitHub Pages

1. Create a GitHub repository, for example `todo-list-api`.
2. Upload all project files, including `daily-tasks.json`.
3. Open **Settings → Pages**.
4. Select **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)` folder.
6. Save and wait for the deployment.
7. Open the published GitHub Pages URL.

Keep `daily-tasks.json` in the same published folder as `index.html`, so the relative API URL works.

## Technologies

- HTML5
- CSS3 (Flexbox, Grid and media queries)
- JavaScript (DOM, events, Fetch API, async/await)
- JSON
- Browser localStorage

## Notes

- The JSON endpoint is read-only. It provides suggestions but does not store user changes.
- Tasks added by the user are saved in the current browser only.
- If the page is opened directly as a local file, browser security may block the JSON request. Use Live Server or another local HTTP server.
