# Flask + MySQL app

A minimal Flask application that connects to MySQL and exposes a health check and a sample users endpoint.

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

The app listens on port 5000. Visit `http://localhost:5000/`, `/db-test`, or `/users`.

## Routes

- `GET /` — basic application health response
- `GET /db-test` — verifies the MySQL connection
- `GET /users` — returns rows from the `users` table as JSON

## EC2 security note

If accessing the app directly from an EC2 instance, allow inbound TCP port 5000 only from trusted IP addresses. For production, put the app behind a reverse proxy and use HTTPS rather than exposing Flask's development server directly.
