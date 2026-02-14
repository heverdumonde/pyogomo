from flask import Blueprint, render_template, current_app, jsonify
from pathlib import Path

pages_bp = Blueprint("pages", __name__)

@pages_bp.get("/")
def home():
    return render_template("index.html")

@pages_bp.get("/__debug_static")
def debug_static():
    sf = Path(current_app.static_folder)
    css = sf / "app.css"
    js = sf / "app.js"
    return jsonify({
        "static_folder": str(sf),
        "static_url_path": current_app.static_url_path,
        "css_exists": css.exists(),
        "css_size": css.stat().st_size if css.exists() else None,
        "js_exists": js.exists(),
        "js_size": js.stat().st_size if js.exists() else None,
    })