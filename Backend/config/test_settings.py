import os

os.environ.setdefault("SECRET_KEY", "mrdoc-test-secret-key-that-is-at-least-32-bytes")
os.environ.setdefault("DB_NAME", "test")
os.environ.setdefault("DB_USER", "test")
os.environ.setdefault("DB_PASSWORD", "test")
os.environ.setdefault("SECURE_SSL_REDIRECT", "False")

from .settings import *

DATABASES["default"] = {
    "ENGINE": "django.db.backends.sqlite3",
    "NAME": ":memory:",
}
