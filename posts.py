import os
from pathlib import Path
from flask import Blueprint, request, jsonify, session, send_from_directory
from werkzeug.utils import secure_filename

from config import UPLOAD_DIR, ALLOWED_DOMAIN, ALLOWED_EMAILS
from pyogomo.utils.security import normalize_email
from pyogomo.services.profanity import check_banned
from pyogomo.services.storage import add_post, list_posts, now_ms, new_id

posts_bp = Blueprint("posts", __name__)

ALLOWED_EXT = {".png",".jpg",".jpeg",".webp",".gif",".mp4",".mov",".webm"}

def email_allowed(email: str) -> bool:
    email = normalize_email(email)
    if not email or ("@" not in email):
        return False
    if not email.endswith("@" + ALLOWED_DOMAIN):
        return False
    if ALLOWED_EMAILS:
        return email in [e.lower() for e in ALLOWED_EMAILS]
    return True

def require_auth():
    return email_allowed(session.get("email"))

def community_label(cid: str) -> str:
    m = {
        "notice": "r/공지",
        "qna": "r/Q&A",
        "cas": "r/CAS",
        "study": "r/공부",
        "free": "r/자유",
    }
    return m.get(cid, "r/표고모")

@posts_bp.get("/posts")
def get_posts():
    mode = (request.args.get("mode") or "all").strip()
    sort = (request.args.get("sort") or "new").strip()

    posts = list_posts()

    if mode != "all" and mode in {"notice","qna","cas","study","free"}:
        posts = [p for p in posts if p["community"] == mode]

    if sort == "hot":
        posts.sort(key=lambda x: (x.get("score",1), x.get("created_at",0)), reverse=True)
    else:
        posts.sort(key=lambda x: x.get("created_at",0), reverse=True)

    return jsonify({"posts": posts})

@posts_bp.post("/posts")
def create_post():
    if not require_auth():
        return jsonify({"message":"로그인이 필요해요."}), 401

    community = (request.form.get("community") or "").strip()
    title = (request.form.get("title") or "").strip()
    body = (request.form.get("body") or "").strip()
    author = (request.form.get("author") or "익명").strip()

    if community not in {"notice","qna","cas","study","free"}:
        return jsonify({"message":"커뮤니티가 올바르지 않아요."}), 400
    if len(title) < 2:
        return jsonify({"message":"제목은 2자 이상이어야 해요."}), 400
    if len(body) < 2:
        return jsonify({"message":"내용은 2자 이상이어야 해요."}), 400

    blocked = check_banned(title + " " + body)
    if blocked:
        return jsonify({"message":"금칙어가 포함되어 등록할 수 없어요.", "blocked": blocked}), 400

    media_url = None
    media_type = None

    f = request.files.get("media")
    if f and f.filename:
        fname = secure_filename(f.filename)
        ext = os.path.splitext(fname)[1].lower()
        if ext not in ALLOWED_EXT:
            return jsonify({"message":"지원하지 않는 파일 형식이에요."}), 400

        Path(UPLOAD_DIR).mkdir(exist_ok=True)
        file_id = new_id()[:12]
        saved = f"{file_id}{ext}"
        f.save(Path(UPLOAD_DIR) / saved)

        media_url = f"/api/uploads/{saved}"
        media_type = "video" if ext in {".mp4",".mov",".webm"} else "image"

    post = {
        "id": new_id(),
        "community": community,
        "community_label": community_label(community),
        "title": title,
        "body": body,
        "author": author,      # 프론트에서 익명#### 생성
        "created_at": now_ms(),
        "score": 1,
        "likes": 0,
        "comments": 0,
        "media_url": media_url,
        "media_type": media_type,
    }
    add_post(post)
    return jsonify({"ok": True, "post": post}), 201

@posts_bp.get("/uploads/<path:filename>")
def uploads(filename):
    return send_from_directory(UPLOAD_DIR, filename)