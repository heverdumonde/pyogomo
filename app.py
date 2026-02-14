from dotenv import load_dotenv
load_dotenv()

from pyogomo import create_app
from config import PORT

app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=PORT, debug=True)