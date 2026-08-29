# Assignment 5 — Retail Store Database (Node.js + MySQL)

A small retail store database (Products, Suppliers, Sales) with all 16 required
tasks implemented as a single runnable Node.js script.

## Tools you need installed

1. **Node.js** (v18+) — https://nodejs.org — includes `npm`.
2. **MySQL Server** (v8+) — https://dev.mysql.com/downloads/mysql/
3. **A MySQL client** (optional, for looking at data visually) — MySQL Workbench
   or the `mysql` command-line client.
4. **Git** — https://git-scm.com — to push the project to GitHub.
5. A code editor, e.g. **VS Code**.

## Project structure

```
assignment5/
├── index.js         # all 16 tasks, run in order
├── bonus.txt         # LeetCode 1581 solution (bonus part)
├── package.json
├── .env.example      # template for your DB credentials
├── .gitignore
└── README.md
```

## How to run it locally

1. Make sure MySQL server is running on your machine.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template and fill in your real MySQL password:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   DB_NAME=retail_store
   DB_PORT=3306
   ```
4. Run the script:
   ```bash
   npm start
   ```
   The script will:
   - create the `retail_store` database if it doesn't exist
   - create/drop/alter the tables (Tasks 1–5)
   - insert the sample data (Task 6)
   - update/delete records (Tasks 7–8)
   - run all the SELECT queries and print results as tables (Tasks 9–13)
   - create the `store_manager` MySQL user and manage its permissions (Tasks 14–16)

You can safely re-run `npm start` — it drops and recreates the tables each time
so you always start from a clean state.

## Uploading to GitHub

1. Create a new repository on GitHub (e.g. `assignment5-retail-store`) —
   don't initialize it with a README (you already have one).
2. In your project folder, run:
   ```bash
   git init
   git add .
   git commit -m "Assignment 5: retail store database (Node.js + MySQL)"
   git branch -M main
   git remote add origin https://github.com/<your-username>/assignment5-retail-store.git
   git push -u origin main
   ```
3. Double-check `.env` was **not** pushed (it's excluded by `.gitignore` —
   only `.env.example` should be visible on GitHub). Never commit real
   database passwords.

## Bonus part

`bonus.txt` contains the SQL solution to the LeetCode problem
"Customer Who Visited but Did Not Make Any Transactions" (problem 1581),
as required by the assignment instructions.
