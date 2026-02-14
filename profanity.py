from pyogomo.utils.security import normalize_text_for_filter

BANNED = [
    "ㅅㅂ","시발","ㅂㅅ","병신","ㅈㄴ","존나",
    "새끼","개새","미친","꺼져","죽어",
]

def check_banned(text: str):
    norm = normalize_text_for_filter(text)
    hits = []
    for w in BANNED:
        if normalize_text_for_filter(w) in norm:
            hits.append(w)
    return sorted(set(hits))