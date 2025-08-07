// frontend/src/components/VideoCall.js
import React, { useState, useEffect, useRef } from 'react';

const VideoCall = ({ socket, user, receiver }) => {
  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const peerConnectionRef = useRef(null);
  const [isCalling, setIsCalling] = useState(false);

  useEffect(() => {
    if (!peerConnectionRef.current) {
      peerConnectionRef.current = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      });

      peerConnectionRef.current.onicecandidate = (event) => {
        if (event.candidate && receiver) {
          socket.emit('ice-candidate', { to: receiver, candidate: event.candidate });
        }
      };

      peerConnectionRef.current.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };
    }

    let stream = null;
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((mediaStream) => {
        stream = mediaStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        if (peerConnectionRef.current && peerConnectionRef.current.signalingState !== 'closed') {
          stream.getTracks().forEach((track) => {
            peerConnectionRef.current.addTrack(track, stream);
          });
        }
      })
      .catch((err) => console.error('Failed to get media:', err));

    socket.on('offer', async (data) => {
      if (peerConnectionRef.current && peerConnectionRef.current.signalingState !== 'closed') {
        try {
          await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.offer));
          const answer = await peerConnectionRef.current.createAnswer();
          await peerConnectionRef.current.setLocalDescription(answer);
          socket.emit('answer', { to: data.from, answer });
        } catch (err) {
          console.error('Error handling offer:', err);
        }
      }
    });

    socket.on('answer', async (data) => {
      if (peerConnectionRef.current && peerConnectionRef.current.signalingState !== 'closed') {
        try {
          await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(data.answer));
        } catch (err) {
          console.error('Error handling answer:', err);
        }
      }
    });

    socket.on('ice-candidate', async (data) => {
      if (peerConnectionRef.current && peerConnectionRef.current.signalingState !== 'closed') {
        try {
          await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (err) {
          console.error('Error handling ICE candidate:', err);
        }
      }
    });

    return () => {
      socket.off('offer');
      socket.off('answer');
      socket.off('ice-candidate');
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [socket, receiver]);

  const startCall = async () => {
    if (peerConnectionRef.current && receiver && !isCalling) {
      setIsCalling(true);
      try {
        const offer = await peerConnectionRef.current.createOffer();
        await peerConnectionRef.current.setLocalDescription(offer);
        socket.emit('offer', { to: receiver, from: user, offer });
      } catch (err) {
        console.error('Failed to start call:', err);
        setIsCalling(false);
      }
    }
  };

  const endCall = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      localVideoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    setIsCalling(false);
  };

  return (
    <div>
      <video ref={localVideoRef} autoPlay muted />
      <video ref={remoteVideoRef} autoPlay />
      <button onClick={startCall} disabled={isCalling || !receiver || receiver.trim() === ''}>
        Start Video Call
      </button>
      <button onClick={endCall} disabled={!isCalling}>
        End Call
      </button>
    </div>
  );
};

export default VideoCall;