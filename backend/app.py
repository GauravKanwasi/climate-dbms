from flask import Flask, render_template, send_from_directory
from flask_cors import CORS
import os
import logging
from api.routes import api_bp

def create_app():
    """
    Create and configure the Flask application.
    """
    app = Flask(__name__,
                static_folder='../frontend',
                template_folder='../frontend')

    # Configure CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": ["*"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })

    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s %(levelname)s: %(message)s'
    )
    logger = logging.getLogger(__name__)

    # Register API blueprint
    app.register_blueprint(api_bp)

    # Configuration
    app.config.update(
        DEBUG=True,
        JSON_SORT_KEYS=False
    )

    # Main route - serve the frontend
    @app.route('/')
    def index():
        """Serve the main frontend page."""
        try:
            return send_from_directory(app.static_folder, 'index.html')
        except Exception as e:
            logger.error(f"Error serving index.html: {e}")
            return "Frontend not found", 404

    # Static file serving
    @app.route('/<path:path>')
    def serve_static(path):
        """Serve static files from the frontend directory."""
        try:
            return send_from_directory(app.static_folder, path)
        except Exception as e:
            logger.error(f"Error serving static file {path}: {e}")
            return f"File not found: {path}", 404

    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return {"error": "Resource not found"}, 404

    @app.errorhandler(500)
    def internal_error(error):
        logger.error(f"Internal server error: {error}")
        return {"error": "Internal server error"}, 500

    @app.errorhandler(503)
    def service_unavailable(error):
        return {"error": "Service unavailable"}, 503

    return app

if __name__ == '__main__':
    app = create_app()

    # Development server configuration
    host = os.environ.get('FLASK_HOST', '0.0.0.0')
    port = int(os.environ.get('FLASK_PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'

    print(f"Starting Climate Visualization API Server...")
    print(f"Server running at: http://{host}:{port}")
    print(f"API documentation: http://{host}:{port}/api/health")
    print(f"Frontend: http://{host}:{port}/")

    app.run(host=host, port=port, debug=debug)