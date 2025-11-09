from flask import Flask, request, jsonify, session
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS, cross_origin
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import config
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'your-secret-key-here'  # Change this to a secure secret key
CORS(app, supports_credentials=True, resources={"*": {"origins": "*"}})

# ---------- Database Configuration ----------
app.config['SQLALCHEMY_DATABASE_URI'] = f"mysql+mysqlconnector://{config.MYSQL_USER}:{config.MYSQL_PASSWORD}@{config.MYSQL_HOST}/{config.MYSQL_DB}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)


# ---------- User Model ----------
class User(db.Model):
    __tablename__ = 'users'
    user_id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='user')  # 'admin' or 'user'
    created_at = db.Column(db.DateTime, server_default=db.func.current_timestamp())
    
    def to_dict(self):
        return {
            'user_id': self.user_id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Vote(db.Model):
    __tablename__ = 'votes'
    vote_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    candidate_id = db.Column(db.Integer, nullable=False)  # Reference to your candidate
    voted_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref=db.backref('votes', lazy=True))


# ---------- Initialize the Database ----------
def init_db():
    db.create_all()
    if User.query.count() == 0:
        # Create admin user
        admin = User(
            first_name="Admin",
            last_name="User",
            email="admin@example.com",
            password_hash=generate_password_hash("admin123"),
            role='admin'
        )
        db.session.add(admin)
        
        # Create sample regular user
        user = User(
            first_name="Regular",
            last_name="User",
            email="user@example.com",
            password_hash=generate_password_hash("user123")
        )
        db.session.add(user)
        db.session.commit()


# ---------- Routes ----------
@app.route('/')
def home():
    return "Flask + MySQL API for User Authentication is running"


# ---------- Get All Users ----------
@app.route('/api/users', methods=['GET'])
def get_users():
    users = User.query.all()
    return jsonify([
        {
            'user_id': u.user_id,
            'first_name': u.first_name,
            'last_name': u.last_name,
            'email': u.email,
            'created_at': u.created_at.isoformat() if u.created_at else None
        }
        for u in users
    ])


def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        user = User.query.get(session['user_id'])
        if not user or user.role != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return f(*args, **kwargs)
    return decorated_function

# ---------- Register User ----------
@app.route('/api/register', methods=['POST'])
@cross_origin()
def register_user():
    data = request.get_json()
    first_name = data.get('first_name')
    last_name = data.get('last_name')
    email = data.get('email')
    password = data.get('password')

    if not all([first_name, last_name, email, password]):
        return jsonify({'error': 'All fields are required'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already registered'}), 400

    hashed_pw = generate_password_hash(password)
    new_user = User(
        first_name=first_name,
        last_name=last_name,
        email=email,
        password_hash=hashed_pw,
        role='user'  # Default role is user
    )
    db.session.add(new_user)
    db.session.commit()

    return jsonify({
        'message': 'User registered successfully',
        'user': new_user.to_dict()
    }), 201


# ---------- Login User ----------
@app.route('/api/login', methods=['POST'])
@cross_origin()
def login_user():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'error': 'Invalid email or password'}), 401

    # Set session
    session['user_id'] = user.user_id
    session['role'] = user.role

    return jsonify({
        'message': 'Login successful',
        'user': user.to_dict(),
        'token': str(user.user_id)  # Simple token for demo, use JWT in production
    })


# ---------- Logout User ----------
@app.route('/api/logout', methods=['POST'])
@login_required
def logout_user():
    session.pop('user_id', None)
    session.pop('role', None)
    return jsonify({'message': 'Logged out successfully'})

# ---------- Get Current User ----------
@app.route('/api/me', methods=['GET'])
@login_required
def get_current_user():
    user = User.query.get(session['user_id'])
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify(user.to_dict())

# ---------- Submit Vote ----------
@app.route('/api/votes', methods=['POST'])
@login_required
def submit_vote():
    data = request.get_json()
    candidate_id = data.get('candidate_id')
    
    if not candidate_id:
        return jsonify({'error': 'Candidate ID is required'}), 400
        
    # Check if user has already voted
    existing_vote = Vote.query.filter_by(user_id=session['user_id']).first()
    if existing_vote:
        return jsonify({'error': 'You have already voted'}), 400
    
    # Create new vote
    new_vote = Vote(
        user_id=session['user_id'],
        candidate_id=candidate_id
    )
    db.session.add(new_vote)
    db.session.commit()
    
    return jsonify({'message': 'Vote submitted successfully'}), 201

# ---------- Get All Votes (Admin Only) ----------
@app.route('/api/votes', methods=['GET'])
@admin_required
def get_all_votes():
    votes = Vote.query.all()
    return jsonify([{
        'vote_id': v.vote_id,
        'user_id': v.user_id,
        'candidate_id': v.candidate_id,
        'voted_at': v.voted_at.isoformat() if v.voted_at else None
    } for v in votes])

# ---------- Delete User (Admin Only) ----------
@app.route('/api/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    if user_id == session['user_id']:
        return jsonify({'error': 'Cannot delete your own account'}), 400
        
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted successfully'})


# ---------- Run ----------
if __name__ == '__main__':
    with app.app_context():
        init_db()
    app.run(debug=True)
