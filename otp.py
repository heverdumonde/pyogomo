import time, secrets, hashlib
from dataclasses import dataclass
from config import OTP_TTL_SEC, OTP_COOLDOWN_SEC, OTP_MAX_TRIES, OTP_LOCK_SEC

@dataclass
class OTPState:
    code_hash: str
    salt: str
    exp: int
    last_sent: int
    tries: int
    lock_until: int

OTP_STORE: dict[str, OTPState] = {}

def _hash(code: str, salt: str) -> str:
    return hashlib.sha256((code + salt).encode("utf-8")).hexdigest()

def can_send(email: str):
    now = int(time.time())
    slot = OTP_STORE.get(email)
    if not slot:
        return True, ""
    if slot.lock_until > now:
        return False, "시도 횟수가 많아 잠시 후 다시 시도해요."
    if now - slot.last_sent < OTP_COOLDOWN_SEC:
        remain = OTP_COOLDOWN_SEC - (now - slot.last_sent)
        return False, f"재전송은 {remain}초 후 가능해요."
    return True, ""

def issue(email: str) -> str:
    now = int(time.time())
    code = f"{secrets.randbelow(100000000):08d}"
    salt = secrets.token_hex(8)
    OTP_STORE[email] = OTPState(
        code_hash=_hash(code, salt),
        salt=salt,
        exp=now + OTP_TTL_SEC,
        last_sent=now,
        tries=0,
        lock_until=0,
    )
    return code

def verify(email: str, code: str):
    now = int(time.time())
    slot = OTP_STORE.get(email)
    if not slot:
        return False, "인증번호를 먼저 요청해요."
    if slot.lock_until > now:
        return False, "잠시 후 다시 시도해요."
    if now > slot.exp:
        OTP_STORE.pop(email, None)
        return False, "인증번호가 만료됐어요. 다시 요청해요."

    if _hash(code, slot.salt) != slot.code_hash:
        slot.tries += 1
        if slot.tries >= OTP_MAX_TRIES:
            slot.lock_until = now + OTP_LOCK_SEC
            OTP_STORE[email] = slot
            return False, "시도 횟수 초과로 잠시 잠금됐어요."
        OTP_STORE[email] = slot
        return False, "인증번호가 일치하지 않아요."

    OTP_STORE.pop(email, None)
    return True, "로그인 완료!"
