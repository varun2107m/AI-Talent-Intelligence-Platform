# AI Talent Intelligence Platform

AI-powered hiring intelligence platform that analyzes a Job Description, screens resumes, ranks candidates, explains scoring, detects hidden talent, checks bias risk, and generates interview questions.

## Features

- JD Intelligence Agent
- Resume Intelligence Agent
- Evaluation Agent
- Explainable Scoring Engine
- Hidden Talent Detection
- Bias Guard Agent
- Candidate Ranking
- Candidate Comparison
- Recruiter Copilot Dashboard
- Interview Intelligence Agent
- CSV Export

## Tech Stack

### Frontend
- React
- Vite
- Axios
- CSS

### Backend
- Node.js
- Express.js
- OpenAI API
- Multer
- Mammoth
- PDF.js
- JSON local storage

## Project Structure

```text
ai-talent-intelligence-platform/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   ├── data/
│   ├── uploads/
│   └── src/
│       ├── agents/
│       ├── controllers/
│       ├── routes/
│       ├── services/
│       └── utils/
│
└── frontend/
    ├── package.json
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── style.css
    └── dist/






# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
