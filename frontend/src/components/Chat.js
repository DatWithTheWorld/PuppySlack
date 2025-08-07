// frontend/src/components/Chat.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Chat = ({ socket, user, receiver }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on('message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    // Only fetch messages if both user and receiver are non-empty
    if (user && receiver && receiver.trim() !== '') {
      axios
        .get(`${process.env.REACT_APP_API_URL}/messages`, {
          params: { sender: user, receiver }
        })
        .then((res) => setMessages(res.data))
        .catch((err) => console.error('Failed to fetch messages:', err));
    }

    return () => {
      socket.off('message');
    };
  }, [socket, user, receiver]);

  const sendMessage = () => {
    if (message && receiver && receiver.trim() !== '') {
      socket.emit('message', { sender: user, receiver, message });
      setMessages((prev) => [...prev, { sender: user, message }]);
      setMessage('');
    }
  };

  return (
    <div>
      <div className="chat-box">
        {messages.map((msg, index) => (
          <div key={index}>
            <strong>{msg.sender}: </strong>{msg.message}
          </div>
        ))}
      </div>
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message"
        disabled={!receiver || receiver.trim() === ''}
      />
      <button onClick={sendMessage} disabled={!receiver || receiver.trim() === ''}>
        Send
      </button>
    </div>
  );
};

export default Chat;