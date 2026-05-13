import json
import os
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = "your-secret-key-here"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

DB_FILE = os.path.join(os.path.dirname(__file__), "users.json")

# In-memory token blocklist — revoked JWTs are stored here until expiry
REVOKED_TOKENS: set = set()


def revoke_token(token: str):
    """Add a JWT to the blocklist, preventing further use."""
    REVOKED_TOKENS.add(token)


def is_token_revoked(token: str) -> bool:
    return token in REVOKED_TOKENS

def _load_db():
    if os.path.exists(DB_FILE):
        with open(DB_FILE, "r") as f:
            return json.load(f)
    return {}

def _save_db(db):
    with open(DB_FILE, "w") as f:
        json.dump(db, f, indent=2)

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def register_user(username: str, full_name: str, password: str) -> bool:
    db = _load_db()
    if username in db:
        return False
    db[username] = {
        "username": username,
        "full_name": full_name,
        "hashed_password": hash_password(password)
    }
    _save_db(db)
    return True

def get_user(username: str):
    db = _load_db()
    return db.get(username)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None

def delete_user(username: str) -> bool:
    """Permanently remove a user and all their data from the JSON store (GDPR Art. 17)."""
    db = _load_db()
    if username not in db:
        return False
    del db[username]
    _save_db(db)
    return True