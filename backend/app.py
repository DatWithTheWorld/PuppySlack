# backend/app.py
from flask import Flask, request, jsonify
from flask_socketio import SocketIO, emit, join_room, leave_room
from flask_cors import CORS
import redis
import os
import json

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key'
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Kết nối Redis
r = redis.Redis(host='localhost', port=6379, db=0)

# Thư mục lưu file
UPLOAD_FOLDER = 'static/uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Lưu tin nhắn vào Redis
def save_message(sender, receiver, message):
    chat_key = f"chat:{sender}:{receiver}"
    r.rpush(chat_key, json.dumps({'sender': sender, 'message': message}))

# Lấy lịch sử tin nhắn
def get_messages(sender, receiver):
    chat_key = f"chat:{sender}:{receiver}"
    messages = r.lrange(chat_key, 0, -1)
    return [json.loads(msg) for msg in messages]

# Quản lý danh sách người dùng online
def add_user_online(user):
    r.sadd('online_users', user)

def remove_user_online(user):
    r.srem('online_users', user)

def get_online_users():
    return [user.decode('utf-8') for user in r.smembers('online_users')]

# API lấy danh sách người dùng online
@app.route('/online-users', methods=['GET'])
def get_online_users_api():
    users = get_online_users()
    return jsonify(users)

# API lấy lịch sử tin nhắn
@app.route('/messages', methods=['GET'])
def get_chat_messages():
    sender = request.args.get('sender')
    receiver = request.args.get('receiver')
    if not sender or not receiver:
        return jsonify({'error': 'Missing sender or receiver'}), 400
    print(f"Fetching messages for {sender} -> {receiver}")  # Debug
    messages = get_messages(sender, receiver)
    return jsonify(messages)

# API tải file
@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    filename = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
    file.save(filename)
    return jsonify({'filename': file.filename})

# SocketIO events
@socketio.on('connect')
def handle_connect():
    emit('status', {'msg': 'Connected to server'})

@socketio.on('join')
def handle_join(data):
    user = data['user']
    join_room(user)  # Thêm user vào room để nhận tin nhắn
    add_user_online(user)
    emit('status', {'msg': f'{user} joined'}, broadcast=True)
    emit('online_users', get_online_users(), broadcast=True)

@socketio.on('disconnect')
def handle_disconnect():
    # Lấy user từ session (yêu cầu lưu user trong session trước)
    # Giả sử user được gửi trong sự kiện join
    # Vì lý do đơn giản, ta không lưu session ở đây, nên cần client gửi user khi disconnect
    emit('online_users', get_online_users(), broadcast=True)

@socketio.on('leave')
def handle_leave(data):
    user = data['user']
    leave_room(user)
    remove_user_online(user)
    emit('status', {'msg': f'{user} left'}, broadcast=True)
    emit('online_users', get_online_users(), broadcast=True)

@socketio.on('message')
def handle_message(data):
    sender = data['sender']
    receiver = data['receiver']
    message = data['message']
    save_message(sender, receiver, message)
    emit('message', {'sender': sender, 'message': message}, room=receiver)

@socketio.on('offer')
def handle_offer(data):
    emit('offer', data, room=data['to'])

@socketio.on('answer')
def handle_answer(data):
    emit('answer', data, room=data['to'])

@socketio.on('ice-candidate')
def handle_ice_candidate(data):
    emit('ice-candidate', data, room=data['to'])

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)