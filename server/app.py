# Importing flask module in the project is mandatory
# An object of Flask class is our WSGI application.
import os
from flask import Flask, jsonify, request, make_response
from flask_cors import CORS
from descope import AuthException, DescopeClient
from dotenv import load_dotenv

# Flask constructor takes the name of
# current module (__name__) as argument.
app = Flask(__name__)
CORS(app)

# Load local development env vars from server/.env if present.
# This keeps production behavior unchanged (still prefers real environment variables).
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"), override=False)

DESCOPE_PROJECT_ID = os.getenv("DESCOPE_PROJECT_ID", "__ProjectID__")
# Descope docs often refer to DESCOPE_BASE_URI; the Python SDK constructor uses `base_url`.
DESCOPE_BASE_URL = os.getenv(
    "DESCOPE_BASE_URL",
    os.getenv("DESCOPE_BASE_URI", "https://api.descope.com"),
)

# Descope base URL defaults to https://api.descope.com, but can be overridden for custom domains/regions.
# See: https://docs.descope.com/getting-started/react/python
descope_client = DescopeClient(project_id=DESCOPE_PROJECT_ID, base_url=DESCOPE_BASE_URL)

print(
    f"Descope server config: DESCOPE_PROJECT_ID={DESCOPE_PROJECT_ID} DESCOPE_BASE_URL={DESCOPE_BASE_URL}"
)
if DESCOPE_PROJECT_ID == "__ProjectID__":
    print(
        "WARNING: DESCOPE_PROJECT_ID is still __ProjectID__. Create server/.env with your real project id and restart."
    )


def _get_bearer_token():
    auth = request.headers.get("Authorization", "")
    if not auth:
        return None
    parts = auth.split(" ", 1)
    if len(parts) != 2:
        return None
    scheme, token = parts[0].strip(), parts[1].strip()
    if scheme.lower() != "bearer" or not token:
        return None
    return token

# The route() function of the Flask class is a decorator,
# which tells the application which URL should call
# the associated function.
@app.route('/un-protected')
# ‘/’ URL is bound with hello_world() function.
def public_assets():
    return 'public assets'

@app.route('/protected', methods=['GET'])
def protected_assets():
    # This endpoint demonstrates backend session validation:
    # - Frontend sends Authorization: Bearer <session_token>
    # - Backend validates the session token with Descope SDK (validate_session)
    # See: https://docs.descope.com/getting-started/react/python

    if DESCOPE_PROJECT_ID == "__ProjectID__":
        return make_response(
            jsonify(
                {
                    "message": "server misconfigured: DESCOPE_PROJECT_ID is still __ProjectID__. Set server/.env (or export env vars) and restart the server.",
                }
            ),
            500,
        )

    session_token = _get_bearer_token()
    if not session_token:
        return make_response(jsonify({"message": "missing bearer token"}), 401)

    try:
        descope_client.validate_session(session_token=session_token)
        return make_response(
            jsonify({"message": "Secret Code: You hit the protected endpoint!", "severity": "danger"}),
            200,
        )

    except AuthException:
        # Safe diagnostics: don't log the full token.
        app.logger.info(
            "protected_assets: AuthException during validate_session (token_len=%s, token_prefix=%s)",
            len(session_token),
            session_token[:12],
        )
        return make_response(
            jsonify(
                {
                    "message": "not allowed",
                    "hint": "Server rejected the session token. Most common causes: DESCOPE_PROJECT_ID mismatch between client and server, expired token, or wrong DESCOPE_BASE_URL for a custom domain setup.",
                }
            ),
            401,
        )
    except Exception:
        # Avoid leaking internals to clients; log on the server side if needed.
        return make_response(jsonify({"message": "server error"}), 500)

# main driver function
if __name__ == '__main__':
 
    # run() method of Flask class runs the application
    # on the local development server.
    app.run(port=8080)