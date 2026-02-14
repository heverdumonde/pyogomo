import time, uuid

POSTS = []

def now_ms() -> int:
    return int(time.time() * 1000)

def new_id() -> str:
    return uuid.uuid4().hex

def add_post(post: dict):
    POSTS.append(post)

def list_posts():
    return list(POSTS)