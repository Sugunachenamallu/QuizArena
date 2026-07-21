import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [room, setRoom] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [onlineCount, setOnlineCount] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [correctAnswerReveal, setCorrectAnswerReveal] = useState(null);
  const [standings, setStandings] = useState([]);
  const [gameEnded, setGameEnded] = useState(false);
  const [finalRankings, setFinalRankings] = useState([]);

  // Socket base url from env or fallback
const socketUrl =
  import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
  useEffect(() => {
    // Connect to Socket server
    const newSocket = io(socketUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    setSocket(newSocket);

    // Global listeners
    newSocket.on('connect', () => {
      console.log('Socket connected successfully');
    });

    newSocket.on('online:count', (count) => {
      setOnlineCount(count);
    });

    // Room listeners
    newSocket.on('room:joined', (data) => {
      if (data.success) {
        setRoom(data.room);
        setIsHost(data.isHost);
        setMessages([]); // Reset chat history
        setGameEnded(false);
        setFinalRankings([]);
      } else {
        alert(data.message || 'Failed to join room');
      }
    });

    newSocket.on('room:updated', (updatedRoom) => {
      setRoom(updatedRoom);
      // Synchronize state with current room status
      if (updatedRoom.status === 'lobby') {
        setCurrentQuestion(null);
        setCorrectAnswerReveal(null);
        setGameEnded(false);
        setFinalRankings([]);
      }
    });

    newSocket.on('room:message', (messageData) => {
      setMessages((prev) => [...prev, messageData]);
    });

    newSocket.on('room:typing_status', (data) => {
      setTypingUsers((prev) => ({
        ...prev,
        [data.username]: data.isTyping
      }));
    });

    newSocket.on('room:countdown', (count) => {
      // Use messages or a custom overlay for countdown
      setMessages((prev) => [
        ...prev,
        { sender: 'System', message: `Game starting in ${count}...`, timestamp: Date.now() }
      ]);
    });

    newSocket.on('quiz:question', (data) => {
      setCurrentQuestion(data.question);
      setQuestionNumber(data.index + 1);
      setTotalQuestions(data.total);
      setCorrectAnswerReveal(null);
      setGameEnded(false);
    });

    newSocket.on('quiz:timer', (time) => {
      setTimeLeft(time);
    });

    newSocket.on('quiz:standings', (scoreStandings) => {
      setStandings(scoreStandings);
    });

    newSocket.on('quiz:reveal_answer', (data) => {
      setCorrectAnswerReveal(data);
    });

    newSocket.on('quiz:complete', (rankings) => {
      setGameEnded(true);
      setFinalRankings(rankings);
      setCurrentQuestion(null);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [socketUrl]);

  // Actions
  const createRoom = (roomSettings) => {
    if (!socket || !user) return;
    socket.emit('room:create', {
      userId: user._id,
      username: user.username,
      avatar: user.avatar,
      category: roomSettings.category,
      difficulty: roomSettings.difficulty,
      questionCount: roomSettings.questionCount,
      maxPlayers: roomSettings.maxPlayers
    });
  };

  const joinRoom = (roomCode) => {
    if (!socket) return;
    const tempUser = user || { _id: `guest_${Math.random().toString(36).substr(2, 9)}`, username: `Guest_${Math.floor(1000 + Math.random() * 9000)}`, avatar: 'avatar-1' };
    socket.emit('room:join', {
      roomCode,
      userId: tempUser._id,
      username: tempUser.username,
      avatar: tempUser.avatar
    });
  };

  const leaveRoom = (roomCode) => {
    if (!socket) return;
    socket.emit('room:leave', { roomCode });
    setRoom(null);
    setIsHost(false);
    setMessages([]);
    setCurrentQuestion(null);
  };

  const toggleReady = (roomCode, ready) => {
    if (!socket) return;
    socket.emit('room:ready', { roomCode, ready });
  };

  const sendChatMessage = (roomCode, message) => {
    if (!socket) return;
    socket.emit('room:chat', { roomCode, message });
  };

  const sendTypingStatus = (roomCode, isTyping) => {
    if (!socket) return;
    socket.emit('room:typing', { roomCode, isTyping });
  };

  const startGame = (roomCode) => {
    if (!socket) return;
    socket.emit('room:start', { roomCode });
  };

  const submitAnswer = (roomCode, questionIndex, answer, timeSpent) => {
    if (!socket) return;
    socket.emit('quiz:submit_answer', {
      roomCode,
      questionIndex,
      answer,
      timeSpent
    });
  };

  const playAgain = (roomCode) => {
    if (!socket) return;
    socket.emit('room:play_again', { roomCode });
  };

  return (
    <SocketContext.Provider value={{
      socket,
      room,
      isHost,
      messages,
      typingUsers,
      onlineCount,
      currentQuestion,
      questionNumber,
      totalQuestions,
      timeLeft,
      correctAnswerReveal,
      standings,
      gameEnded,
      finalRankings,
      createRoom,
      joinRoom,
      leaveRoom,
      toggleReady,
      sendChatMessage,
      sendTypingStatus,
      startGame,
      submitAnswer,
      playAgain
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useGameSocket = () => useContext(SocketContext);
