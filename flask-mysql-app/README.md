# Flask + MySQL app

A Flask application with a dashboard that connects to MySQL and shows service status and sample users.

## Requirements

- Python 3.10+
- MySQL Server

## Run locally or on Ubuntu

1. Create and activate a virtual environment:

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

2. Install dependencies and configure the database connection:

   ```bash
   pip install -r requirements.txt
   cp .env.example .env
   nano .env
   ```

3. Create the database and sample table in MySQL (change the password to a strong value):

   ```sql
   CREATE DATABASE flaskdb;
   CREATE USER 'flaskuser'@'localhost' IDENTIFIED BY 'change-me';
   GRANT ALL PRIVILEGES ON flaskdb.* TO 'flaskuser'@'localhost';
   FLUSH PRIVILEGES;

   USE flaskdb;
   CREATE TABLE users (
       id INT AUTO_INCREMENT PRIMARY KEY,
       name VARCHAR(100) NOT NULL,
       email VARCHAR(255) NOT NULL UNIQUE
   );

   INSERT INTO users (name, email)
   VALUES ('Demo User', 'demo@example.com');
   ```

4. Start the app:

   ```bash
   python app.py
   ```

The app listens on port 5000. Visit `http://localhost:5000/` for the dashboard, `/db-test` for the database connection check, or `/users` for the users JSON endpoint.

## Run with Docker

Build the image from this directory:

```bash
docker build -t flask-mysql-app .
```

Create `.env` from `.env.example` and set `DB_HOST` to a MySQL host reachable
from the container (not `127.0.0.1`, which refers to the container itself).
Then start the app:

```bash
docker run --rm --name flask-mysql-app --env-file .env -p 5000:5000 flask-mysql-app
```

## Routes

- `GET /` — application dashboard
- `GET /db-test` — verifies the MySQL connection
- `GET /users` — returns rows from the `users` table as JSON

## EC2 security note

If accessing the app directly from an EC2 instance, allow inbound TCP port 5000 only from trusted IP addresses. For production, put the app behind a reverse proxy and use HTTPS rather than exposing Flask's development server directly.
