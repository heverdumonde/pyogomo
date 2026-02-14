import smtplib
from email.mime.text import MIMEText
from config import SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM

def send_email(to_email: str, subject: str, body: str):
    # 개발 모드: SMTP 미설정이면 콘솔로 출력하고 성공 처리
    if not (SMTP_USER and SMTP_PASS):
        print("\n=== [DEV MAIL] ===")
        print("TO:", to_email)
        print("SUBJECT:", subject)
        print("BODY:\n", body)
        print("=== [/DEV MAIL] ===\n")
        return

    msg = MIMEText(body, _charset="utf-8")
    msg["Subject"] = subject
    msg["From"] = MAIL_FROM or SMTP_USER
    msg["To"] = to_email

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
        s.starttls()
        s.login(SMTP_USER, SMTP_PASS)
        s.sendmail(msg["From"], [to_email], msg.as_string())