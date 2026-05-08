from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)

    CORS(app)

    from .routes import productos_bp
    app.register_blueprint(productos_bp)

    @app.route("/")
    def home():
        return {"message": "API funcionando con MongoDB Atlas"}

    return app