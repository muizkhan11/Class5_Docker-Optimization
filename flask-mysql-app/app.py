"""Small Flask API connected to MySQL.

Configure DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME in the environment.
For local development, copy .env.example to .env.
"""
import os

import mysql.connector
from dotenv import load_dotenv
from flask import Flask, jsonify

load_dotenv()
app = Flask(__name__)


def get_db_connection():
    """Create and return a MySQL connection using environment settings."""
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "flaskuser"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "flaskdb"),
        connection_timeout=5,
    )


@app.get("/")
def home():
    """Basic health route."""
    return jsonify(
        message="Flask + MySQL app is running",
        endpoints=["/db-test", "/users"],
    )


@app.get("/db-test")
def db_test():
    """Check that the app can connect to MySQL."""
    connection = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT 1")
        cursor.fetchone()
        cursor.close()
        return jsonify(status="ok", message="Connected to MySQL")
    except mysql.connector.Error:
        app.logger.exception("MySQL connection test failed")
        return jsonify(status="error", message="Could not connect to MySQL"), 503
    finally:
        if connection is not None and connection.is_connected():
            connection.close()


@app.get("/users")
def users():
    """Return users from the sample users table."""
    connection = None
    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("SELECT id, name, email FROM users ORDER BY id")
        rows = cursor.fetchall()
        cursor.close()
        return jsonify(users=rows)
    except mysql.connector.Error:
        app.logger.exception("Could not fetch users")
        return jsonify(error="Could not fetch users from MySQL"), 503
    finally:
        if connection is not None and connection.is_connected():
            connection.close()


if __name__ == "__main__":
    # 0.0.0.0 makes the app reachable from outside the VM/container.
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
