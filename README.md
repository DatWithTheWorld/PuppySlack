# Chat App

A real-time chat and video call application built with Flask, SocketIO, Redis, and React (JSX). Users can join with a username, view online users, chat, make video calls, and upload files.

## Features
- **Real-time Chat**: Send/receive messages instantly, stored in Redis.
- **Video Call**: WebRTC-based video calls showing local and remote video streams.
- **File Upload**: Upload files to `backend/static/uploads`.
- **Online Users**: Displays online users, updated when users join/disconnect.
- **Error Handling**: Fixes issues like premature UI transitions, 400 BAD REQUEST, and WebRTC `InvalidStateError`.

## Project Structure
```
chat-app/
├── backend/
│   ├── app.py                  # Flask backend with SocketIO and Redis
│   ├── requirements.txt        # Python dependencies
│   └── static/
│       └── uploads/            # Directory for uploaded files
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Chat.js         # Chat component
│   │   │   ├── VideoCall.js    # Video call component (WebRTC)
│   │   │   └── FileUpload.js   # File upload component
│   │   ├── App.js              # Main React component
│   │   ├── App.css             # Styles
│   │   └── index.js            # React entry point
│   ├── .env                    # Environment variables
│   └── package.json            # Node.js dependencies
└── README.md                   # This file
```

## Prerequisites
- Python 3.8+
- Node.js 14+
- Redis
- Web browser (Chrome, Edge, or Firefox for WebRTC)

## Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd chat-app
```

### 2. Set Up Redis
- Download Redis for Windows from [GitHub](https://github.com/microsoftarchive/redis/releases).
- Extract to `C:\Redis`.
- Run Redis:
  ```cmd
  cd C:\Redis
  redis-server.exe
  ```

### 3. Set Up Backend
1. Navigate to backend:
   ```cmd
   cd backend
   ```
2. Create/activate virtual environment:
   ```cmd
   python -m venv venv
   venv\Scripts\activate
   ```
3. Install dependencies:
   ```cmd
   pip install -r requirements.txt
   ```
   Content of `requirements.txt`:
   ```plaintext
   Flask==2.3.2
   flask-socketio==5.3.4
   redis==4.5.4
   python-socketio==5.8.0
   eventlet==0.33.3
   dnspython==2.2.1
   flask-cors==4.0.0
   ```
4. Run backend:
   ```cmd
   python app.py
   ```

### 4. Set Up Frontend
1. Navigate to frontend:
   ```cmd
   cd frontend
   ```
2. Install dependencies:
   ```cmd
   npm install
   ```
3. Create `.env` file in `frontend/`:
   ```plaintext
   REACT_APP_API_URL=http://localhost:5000
   ```
4. Run frontend:
   ```cmd
   npm start
   ```

### 5. Access App
- Open `http://localhost:3000` in two browser tabs.

## Usage
1. **Join**:
   - Tab 1: Enter `user1`, click "Join".
   - Tab 2: Enter `user2`, click "Join".
2. **Select Recipient**:
   - In tab 1, see `user2` in online users list, click to select as `receiver`.
   - In tab 2, select `user1`.
3. **Chat**:
   - Type a message, click "Gửi" to send to the recipient.
4. **Video Call**:
   - Click "Bắt đầu gọi video" to start a call.
   - See your camera (local video) and recipient’s camera (remote video).
   - Click "Kết thúc cuộc gọi" to end.
5. **File Upload**:
   - Select a file, click "Tải lên" to save to `backend/static/uploads`.
6. **Disconnect**:
   - Close a tab; the user is removed from the online list.

## Debugging
1. **UI Switches Early**:
   - Ensure `App.js` uses `isJoined` state.
2. **400 BAD REQUEST (/messages)**:
   - Verify `receiver` is selected from online users.
   - Check backend logs: `Fetching messages for ...`.
3. **WebRTC InvalidStateError**:
   - Grant camera/microphone permissions.
   - Check console for `Local stream set`, `Remote stream received`.
   - If remote video fails, add a TURN server in `VideoCall.js`:
     ```jsx
     iceServers: [
       { urls: 'stun:stun.l.google.com:19302' },
       { urls: 'turn:your-turn-server', username: 'your-username', credential: 'your-credential' }
     ]
     ```
4. **Online Users Not Updating**:
   - Check Redis: `HKEYS online_users` in `redis-cli`.
   - Verify SocketIO (`Connected to server` in console).
5. **Firewall**:
   - Allow port 5000:
     ```cmd
     netsh advfirewall firewall add rule name="Allow Flask 5000" dir=in action=allow protocol=TCP localport=5000
     ```

## Troubleshooting
- **Console Logs**: Check browser DevTools (F12 > Console/Network).
- **Backend Logs**: Monitor `app.py` terminal.
- **Redis Check**:
  ```cmd
  cd C:\Redis
  redis-cli
  HKEYS online_users
  ```
- Report errors with console logs and behavior details.

## Future Improvements
- Add user authentication.
- Implement TURN server for WebRTC.
- Use Tailwind CSS for styling.
- Add message encryption.

## License
MIT License.