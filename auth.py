from flask import Blueprint, request, jsonify, session
from config import ALLOWED_DOMAIN, ALLOWED_EMAILS, OTP_TTL_SEC
from pyogomo.utils.security import normalize_email, is_valid_email
from pyogomo.services import otp as otp_service
from pyogomo.services.mailer import send_email

auth_bp = Blueprint("auth", __name__)

def email_allowed(email: str) -> bool:
    if not is_valid_email(email):
        return False
    if not email.endswith("@" + ALLOWED_DOMAIN):
        return False
    if ALLOWED_EMAILS:
        return email in [e.lower() for e in ALLOWED_EMAILS]
    return True

@auth_bp.get("/me")
def me():
    email = session.get("email")
    authed = bool(email) and email_allowed(email)
    return jsonify({"authed": authed, "email": email if authed else None})

@auth_bp.post("/send-otp")
def send_otp():
    data = request.get_json(silent=True) or {}
    email = normalize_email(data.get("email"))

    if not email_allowed(email):
        return jsonify({"ok": False, "message": "허용되지 않은 학교 이메일이에요."}), 400

    ok, msg = otp_service.can_send(email)
    if not ok:
        return jsonify({"ok": False, "message": msg}), 429

    code = otp_service.issue(email)
    subject = "[표고모] 로그인 인증번호"
    body = (
        "표고모 로그인 인증번호입니다.\n\n"
        f"인증번호: {code}\n"
        f"유효시간: {OTP_TTL_SEC//60}분\n\n"
        "본인이 요청하지 않았다면 이 메일을 무시하세요."
    )
    send_email(email, subject, body)
    return jsonify({"ok": True, "message": "인증번호를 보냈어요."})

@auth_bp.post("/verify-otp")
def verify_otp():
    data = request.get_json(silent=True) or {}
    email = normalize_email(data.get("email"))
    code = str(data.get("code") or "").strip()

    if not email_allowed(email):
        return jsonify({"ok": False, "message": "허용되지 않은 이메일이에요."}), 400

    ok, msg = otp_service.verify(email, code)
    if not ok:
        return jsonify({"ok": False, "message": msg}), 400

    session["email"] = email
    session.permanent = True
    return jsonify({"ok": True, "message": "로그인 완료!"})

@auth_bp.post("/logout")
def logout():
    session.pop("email", None)
    return jsonify({"ok": True})