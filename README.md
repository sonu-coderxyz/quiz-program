# Quiz Program

A full-stack quiz application with dynamic question loading and server-side score tracking.

- **Frontend:** HTML, CSS, JavaScript (vanilla, no framework)
- **Backend:** Node.js, Express.js
- **Data:** JSON files (no database required)

## Features

- Questions are fetched dynamically from the backend — nothing is hardcoded in the HTML.
- Answers are graded **server-side**, so the answer key never reaches the browser.
- Live progress bar and running score while the quiz is in progress.
- Dedicated results page with a per-question breakdown (correct / incorrect).
- Every attempt is persisted to `server/data/results.json`.

## Project Structure

```
quiz-program/
├── client/                 # Frontend (static, served by Express)
│   ├── index.html          # Quiz page
│   ├── result.html         # Result page
│   ├── css/
│   │   ├── style.css       # Design tokens, layout, shared components
│   │   └── quiz.css        # Quiz-specific styles
│   ├── js/
│   │   ├── quiz.js         # Quiz logic (question flow, scoring UI)
│   │   ├── result.js       # Renders the graded result
│   │   └── api.js          # All fetch() calls to the backend
│   └── assets/
│       └── logo.png
│
├── server/                 # Backend
│   ├── server.js           # Express app entry point
│   ├── routes/quizRoutes.js
│   ├── controllers/quizController.js
│   ├── utils/fileHandler.js
│   └── data/
│       ├── questions.json  # Question bank
│       └── results.json    # Stored attempts (auto-updated)
│
├── package.json
└── .gitignore
```

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# App will be available at:
# http://localhost:3000
```

For auto-reload during development (requires nodemon, already listed in devDependencies):

```bash
npm run dev
```

## API Reference

| Method | Endpoint              | Description                                      |
|--------|------------------------|--------------------------------------------------|
| GET    | `/api/quiz/questions`  | Returns quiz questions (answer key stripped)      |
| POST   | `/api/quiz/submit`     | Body: `{ name, answers: [{id, selected}] }` — grades and stores the attempt |
| GET    | `/api/quiz/results`    | Returns all stored attempts, most recent first    |

## Adding Questions

Edit `server/data/questions.json`. Each entry looks like:

```json
{
  "id": 11,
  "question": "Your question text?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": 2,
  "category": "Science"
}
```

`answer` is the zero-based index of the correct option in `options`. No server restart is needed — the file is read fresh on every request.
