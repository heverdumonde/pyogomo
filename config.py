import os

def env(name: str, default: str = "") -> str:
    return (os.environ.get(name, default) or "").strip()

FLASK_SECRET = env("FLASK_SECRET", "dev-secret-change-me")
ALLOWED_DOMAIN = env("ALLOWED_DOMAIN", "school.go.kr")

_raw = env("ALLOWED_EMAILS", "")
ALLOWED_EMAILS = [x.strip().lower() for x in _raw.split(",") if x.strip()]

SMTP_HOST = env("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(env("SMTP_PORT", "587") or "587")
SMTP_USER = env("SMTP_USER", "")
SMTP_PASS = env("SMTP_PASS", "")
MAIL_FROM = env("MAIL_FROM", SMTP_USER or "표고모 <noreply@pyogomo.local>")

PORT = int(env("PORT", "5000") or "5000")
UPLOAD_DIR = env("UPLOAD_DIR", "uploads")

OTP_TTL_SEC = 300
OTP_COOLDOWN_SEC = 30
OTP_MAX_TRIES = 5
OTP_LOCK_SEC = 600