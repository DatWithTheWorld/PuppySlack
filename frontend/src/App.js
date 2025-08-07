// frontend/src/App.js
import React, { useState, useEffect } from 'react';
import Chat from './components/Chat';
import VideoCall from './components/VideoCall';
import FileUpload from './components/FileUpload';
import axios from 'axios';
import './App.css';
import io from 'socket.io-client';

const socket = io(process.env.REACT_APP_API_URL);

function App() {
  const [user, setUser] = useState('');
  const [isJoined, setIsJoined] = useState(false); // Thêm trạng thái isJoined
  const [receiver, setReceiver] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isValidReceiver, setIsValidReceiver] = useState(false);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to server');
    });

    socket.on('online_users', (users) => {
      setOnlineUsers(users.filter((u) => u !== user));
    });

    // Lấy danh sách người dùng online khi đã join
    if (isJoined) {
      axios
        .get(`${process.env.REACT_APP_API_URL}/online-users`)
        .then((res) => setOnlineUsers(res.data.filter((u) => u !== user)))
        .catch((err) => console.error('Failed to fetch online users:', err));
    }

    return () => {
      socket.off('connect');
      socket.off('online_users');
      if (isJoined && user) {
        socket.emit('leave', { user });
      }
    };
  }, [isJoined, user]);

  useEffect(() => {
    setIsValidReceiver(receiver.trim() !== '' && onlineUsers.includes(receiver));
  }, [receiver, onlineUsers]);

  const handleJoin = () => {
    if (user && user.trim() !== '') {
      socket.emit('join', { user });
      setIsJoined(true); // Chuyển trạng thái sang đã join
    }
  };

  const handleReceiverSelect = (selectedUser) => {
    setReceiver(selectedUser);
  };

  return (
    <div className="App">
      <h1>Chat App</h1>
      {!isJoined ? (
        <div>
          <input
            type="text"
            placeholder="Enter your username"
            onChange={(e) => setUser(e.target.value)}
          />
          <button onClick={handleJoin} disabled={!user || user.trim() === ''}>
            Join
          </button>
        </div>
      ) : (
        <div>
          <h3>Online Users</h3>
          <ul className="online-users">
            {onlineUsers.length > 0 ? (
              onlineUsers.map((onlineUser) => (
                <li key={onlineUser}>
                  <button onClick={() => handleReceiverSelect(onlineUser)}>
                    {onlineUser}
                  </button>
                </li>
              ))
            ) : (
              <p>No other users online</p>
            )}
          </ul>
          <p>Selected Receiver: {receiver || 'None'}</p>
          {isValidReceiver ? (
            <>
              <Chat socket={socket} user={user} receiver={receiver} />
              <VideoCall socket={socket} user={user} receiver={receiver} />
              <FileUpload />
            </>
          ) : (
            <p>Select a user from the online list to start chatting or calling.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;