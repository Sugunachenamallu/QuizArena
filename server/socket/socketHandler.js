const Question = require('../models/Question');
const User = require('../models/User');
const GameResult = require('../models/GameResult');

// In-memory room storage
const rooms = {};

// Helper to generate a 6-character room code
const generateRoomCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  } while (rooms[code]); // Ensure uniqueness
  return code;
};

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Track online user count
    io.emit('online:count', io.engine.clientsCount);

    // Track active user profile link
    let currentUserId = null;
    let currentUsername = '';

    // ==========================================
    // 1. CREATE ROOM
    // ==========================================
    socket.on('room:create', async (data) => {
      try {
        const { userId, username, avatar, category, difficulty, questionCount = 10, maxPlayers = 10 } = data;
        
        currentUserId = userId;
        currentUsername = username;

        // Fetch questions from DB
        const matchQuery = {};
        if (category && category !== 'All') {
          matchQuery.category = category;
        }
        if (difficulty && difficulty !== 'All') {
          matchQuery.difficulty = difficulty;
        }

        let fetchedQuestions = await Question.aggregate([
          { $match: matchQuery },
          { $sample: { size: parseInt(questionCount) } }
        ]);

        // Fallback: If not enough questions in that specific category/difficulty, fetch general ones
        if (fetchedQuestions.length < parseInt(questionCount)) {
          const fallbackQuestions = await Question.aggregate([
            { $sample: { size: parseInt(questionCount) } }
          ]);
          fetchedQuestions = fetchedQuestions.concat(fallbackQuestions).slice(0, parseInt(questionCount));
        }

        const roomCode = generateRoomCode();
        
        rooms[roomCode] = {
          code: roomCode,
          hostId: userId,
          hostSocketId: socket.id,
          category: category || 'General Knowledge',
          difficulty: difficulty || 'Medium',
          questionCount: parseInt(questionCount),
          maxPlayers: parseInt(maxPlayers),
          status: 'lobby', // lobby, countdown, quiz, end
          players: [
            {
              id: userId,
              username,
              avatar,
              socketId: socket.id,
              ready: true, // Host is ready by default
              score: 0,
              correctAnswers: 0,
              answeredThisQuestion: false,
              timeSpent: 0
            }
          ],
          questions: fetchedQuestions,
          currentQuestionIndex: -1,
          questionTimer: 15, // seconds per question
          timerInterval: null
        };

        socket.join(roomCode);
        socket.emit('room:joined', { success: true, room: rooms[roomCode], isHost: true });
        io.to(roomCode).emit('room:updated', rooms[roomCode]);
        console.log(`Room created: ${roomCode} by ${username}`);
      } catch (err) {
        console.error('Error creating room:', err);
        socket.emit('room:error', { message: 'Failed to create room' });
      }
    });

    // ==========================================
    // 2. JOIN ROOM
    // ==========================================
    socket.on('room:join', (data) => {
      const { roomCode, userId, username, avatar } = data;
      const room = rooms[roomCode?.toUpperCase()];

      if (!room) {
        return socket.emit('room:joined', { success: false, message: 'Room not found' });
      }

      if (room.status !== 'lobby') {
        return socket.emit('room:joined', { success: false, message: 'Game has already started' });
      }

      if (room.players.length >= room.maxPlayers) {
        return socket.emit('room:joined', { success: false, message: 'Room is full' });
      }

      // Check if user is already in the room
      const exists = room.players.find(p => p.id === userId);
      if (exists) {
        exists.socketId = socket.id; // Update socket ID on reconnect/refresh
      } else {
        room.players.push({
          id: userId,
          username,
          avatar,
          socketId: socket.id,
          ready: false,
          score: 0,
          correctAnswers: 0,
          answeredThisQuestion: false,
          timeSpent: 0
        });
      }

      currentUserId = userId;
      currentUsername = username;

      socket.join(room.code);
      socket.emit('room:joined', { success: true, room, isHost: room.hostId === userId });
      io.to(room.code).emit('room:updated', room);
      io.to(room.code).emit('room:message', {
        sender: 'System',
        message: `${username} has joined the room.`,
        timestamp: Date.now()
      });
      console.log(`User ${username} joined Room ${room.code}`);
    });

    // ==========================================
    // 3. READY TOGGLE
    // ==========================================
    socket.on('room:ready', (data) => {
      const { roomCode, ready } = data;
      const room = rooms[roomCode?.toUpperCase()];

      if (!room) return;

      const player = room.players.find(p => p.socketId === socket.id);
      if (player) {
        player.ready = ready;
        io.to(room.code).emit('room:updated', room);
      }
    });

    // ==========================================
    // 4. CHAT MESSAGE & TYPING
    // ==========================================
    socket.on('room:chat', (data) => {
      const { roomCode, message } = data;
      const room = rooms[roomCode?.toUpperCase()];
      if (!room) return;

      const player = room.players.find(p => p.socketId === socket.id);
      if (player) {
        io.to(room.code).emit('room:message', {
          sender: player.username,
          message: message,
          timestamp: Date.now()
        });
      }
    });

    socket.on('room:typing', (data) => {
      const { roomCode, isTyping } = data;
      const room = rooms[roomCode?.toUpperCase()];
      if (!room) return;

      const player = room.players.find(p => p.socketId === socket.id);
      if (player) {
        socket.to(room.code).emit('room:typing_status', {
          username: player.username,
          isTyping
        });
      }
    });

    // ==========================================
    // 5. START GAME
    // ==========================================
    socket.on('room:start', (data) => {
      console.log("========== START BUTTON CLICKED ==========");
  console.log(data);

      const { roomCode } = data;
      const room = rooms[roomCode?.toUpperCase()];

      if (!room) return;
      if (room.hostSocketId !== socket.id) {
        return socket.emit('room:error', { message: 'Only the host can start the game' });
      }

      // Check if all other players are ready
      const allReady = room.players.every(p => p.ready);
      if (!allReady) {
        return socket.emit('room:error', { message: 'All players must be ready to start' });
      }

      room.status = 'countdown';
      io.to(room.code).emit('room:updated', room);

      let countdown = 5;
      io.to(room.code).emit('room:message', {
        sender: 'System',
        message: 'Game starting in 5 seconds...',
        timestamp: Date.now()
      });

      const interval = setInterval(() => {
        io.to(room.code).emit('room:countdown', countdown);
        countdown--;

        if (countdown < 0) {
          clearInterval(interval);
          room.status = 'quiz';
          room.currentQuestionIndex = 0;
          io.to(room.code).emit('room:updated', room);
          sendQuestion(room);
        }
      }, 1000);
    });

    // ==========================================
    // 6. QUESTION DISPATCH
    // ==========================================
    const sendQuestion = (room) => {
      // Reset answer flags
       console.log("========== SEND QUESTION ==========");
  console.log("Questions:", room.questions.length);
  console.log("Current Index:", room.currentQuestionIndex);
  console.log("First Question:", room.questions[0]);

      room.players.forEach(p => {
        p.answeredThisQuestion = false;
        p.timeSpent = 0;
      });

      const question = room.questions[room.currentQuestionIndex];
      if (!question) {
        return endGame(room);
      }

      // Scrub answers for non-revealed state
      const safeQuestion = {
        _id: question._id,
        category: question.category,
        difficulty: question.difficulty,
        questionType: question.questionType,
        questionText: question.questionText,
        codeSnippet: question.codeSnippet,
        imageUrl: question.imageUrl,
        options: question.options
      };

      io.to(room.code).emit('quiz:question', {
        question: safeQuestion,
        index: room.currentQuestionIndex,
        total: room.questionCount
      });

      // Start question timer
      let timeLeft = room.questionTimer;
      io.to(room.code).emit('quiz:timer', timeLeft);

      if (room.timerInterval) clearInterval(room.timerInterval);
      
      room.timerInterval = setInterval(() => {
        timeLeft--;
        io.to(room.code).emit('quiz:timer', timeLeft);

        if (timeLeft <= 0) {
          clearInterval(room.timerInterval);
          revealAnswer(room);
        }
      }, 1000);
    };

    // ==========================================
    // 7. SUBMIT ANSWER
    // ==========================================
    socket.on('quiz:submit_answer', (data) => {
      const { roomCode, questionIndex, answer, timeSpent } = data;
      const room = rooms[roomCode?.toUpperCase()];

      if (!room || room.status !== 'quiz') return;
      if (room.currentQuestionIndex !== questionIndex) return;

      const player = room.players.find(p => p.socketId === socket.id);
      if (!player || player.answeredThisQuestion) return;

      player.answeredThisQuestion = true;
      player.timeSpent = timeSpent;

      const question = room.questions[room.currentQuestionIndex];
      // Compare answers case-insensitively for fill-in-blank, and exactly for choices
      const isCorrect = question.correctAnswer.trim().toLowerCase() === answer?.trim().toLowerCase();

      if (isCorrect) {
        player.correctAnswers += 1;
        // Scoring formula: Base 100 + Speed Bonus (max 50 points based on speed fraction)
        const speedRatio = Math.max(0, (room.questionTimer - timeSpent) / room.questionTimer);
        const speedBonus = Math.round(speedRatio * 50);
        player.score += 100 + speedBonus;
      }

      // Emit live updates to scores
      io.to(room.code).emit('quiz:standings', room.players.map(p => ({
        username: p.username,
        score: p.score,
        correctAnswers: p.correctAnswers,
        answered: p.answeredThisQuestion,
        avatar: p.avatar
      })).sort((a, b) => b.score - a.score));

      // If all players submitted, skip remaining timer and reveal answer
      const allAnswered = room.players.every(p => p.answeredThisQuestion);
      if (allAnswered) {
        clearInterval(room.timerInterval);
        revealAnswer(room);
      }
    });

    // ==========================================
    // 8. REVEAL ANSWER & EXPLANATION
    // ==========================================
    const revealAnswer = (room) => {
      const question = room.questions[room.currentQuestionIndex];
      io.to(room.code).emit('quiz:reveal_answer', {
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        index: room.currentQuestionIndex
      });

      // Wait 4 seconds for display of correct answer, then proceed
      setTimeout(() => {
        if (room.status !== 'quiz') return; // Safety check
        room.currentQuestionIndex += 1;
        if (room.currentQuestionIndex < room.questionCount) {
          sendQuestion(room);
        } else {
          endGame(room);
        }
      }, 4500);
    };

    // ==========================================
    // 9. END GAME
    // ==========================================
    const endGame = async (room) => {
      if (room.timerInterval) clearInterval(room.timerInterval);
      room.status = 'end';
      io.to(room.code).emit('room:updated', room);

      // Sort final rankings
      const standings = [...room.players].sort((a, b) => b.score - a.score);

      // Save match results to DB for registered users
      const savePromises = standings.map(async (player, index) => {
        if (player.id && !player.id.startsWith('guest_')) {
          try {
            const user = await User.findById(player.id);
            if (user) {
              const placement = index + 1;
              let xpEarned = player.correctAnswers * 10;
              let coinsEarned = player.correctAnswers * 5;

              // Placement bonuses
              if (placement === 1) {
                xpEarned += 100;
                coinsEarned += 50;
              } else if (placement === 2) {
                xpEarned += 50;
                coinsEarned += 25;
              } else {
                xpEarned += 20;
                coinsEarned += 10;
              }

              // Create GameResult
              await GameResult.create({
                user: user._id,
                mode: 'multiplayer',
                score: player.score,
                totalQuestions: room.questionCount,
                correctAnswers: player.correctAnswers,
                category: room.category,
                difficulty: room.difficulty,
                xpEarned,
                coinsEarned,
                placement
              });

              // Update User Profiles
              user.gamesPlayed += 1;
              if (placement === 1) {
                user.wins += 1;
              } else {
                user.losses += 1;
              }
              user.xp += xpEarned;
              user.coins += coinsEarned;

              // Compute new accuracy
              const allResults = await GameResult.find({ user: user._id });
              const totalCorrect = allResults.reduce((sum, curr) => sum + curr.correctAnswers, 0);
              const totalQuestionsAsked = allResults.reduce((sum, curr) => sum + curr.totalQuestions, 0);
              user.accuracy = totalQuestionsAsked > 0 ? Math.round((totalCorrect / totalQuestionsAsked) * 100) : 0;

              // Check and unlock achievements
              const ACHIEVEMENTS_LIST = {
                FIRST_WIN: '🏆 First Win',
                TEN_WINS: '🔥 Win 10 Matches',
                PERFECT_SCORE: '💯 Perfect Score',
                COMPLETED_100: '🎯 100 Questions Completed',
                XP_MASTER: '⚡ XP Master'
              };

              const newBadges = [];
              if (user.wins >= 1 && !user.achievements.includes(ACHIEVEMENTS_LIST.FIRST_WIN)) {
                user.achievements.push(ACHIEVEMENTS_LIST.FIRST_WIN);
                newBadges.push(ACHIEVEMENTS_LIST.FIRST_WIN);
              }
              if (user.wins >= 10 && !user.achievements.includes(ACHIEVEMENTS_LIST.TEN_WINS)) {
                user.achievements.push(ACHIEVEMENTS_LIST.TEN_WINS);
                newBadges.push(ACHIEVEMENTS_LIST.TEN_WINS);
              }
              if (player.correctAnswers === room.questionCount && room.questionCount >= 5 && !user.achievements.includes(ACHIEVEMENTS_LIST.PERFECT_SCORE)) {
                user.achievements.push(ACHIEVEMENTS_LIST.PERFECT_SCORE);
                newBadges.push(ACHIEVEMENTS_LIST.PERFECT_SCORE);
              }
              if (totalQuestionsAsked >= 100 && !user.achievements.includes(ACHIEVEMENTS_LIST.COMPLETED_100)) {
                user.achievements.push(ACHIEVEMENTS_LIST.COMPLETED_100);
                newBadges.push(ACHIEVEMENTS_LIST.COMPLETED_100);
              }
              if (user.xp >= 1000 && !user.achievements.includes(ACHIEVEMENTS_LIST.XP_MASTER)) {
                user.achievements.push(ACHIEVEMENTS_LIST.XP_MASTER);
                newBadges.push(ACHIEVEMENTS_LIST.XP_MASTER);
              }

              await user.save();
              console.log(`Saved stats for ${player.username}. Unlocked: ${newBadges.join(', ')}`);
            }
          } catch (e) {
            console.error(`Error saving multiplayer stats for player ${player.username}:`, e);
          }
        }
      });

      await Promise.all(savePromises);

      // Emit game complete standings
      io.to(room.code).emit('quiz:complete', standings.map((p, idx) => ({
        id: p.id,
        username: p.username,
        avatar: p.avatar,
        score: p.score,
        correctAnswers: p.correctAnswers,
        placement: idx + 1
      })));
    };

    // ==========================================
    // 10. PLAY AGAIN / RE-LOBBY SYNC
    // ==========================================
    socket.on('room:play_again', (data) => {
      const { roomCode } = data;
      const room = rooms[roomCode?.toUpperCase()];

      if (!room) return;

      // Only allow host to trigger play again
      if (room.hostSocketId !== socket.id) {
        return socket.emit('room:error', { message: 'Only host can reset the game' });
      }

      // Fetch fresh random questions
      Question.aggregate([
        { $match: { category: room.category !== 'All' ? room.category : { $exists: true }, difficulty: room.difficulty !== 'All' ? room.difficulty : { $exists: true } } },
        { $sample: { size: room.questionCount } }
      ]).then((freshQuestions) => {
        room.questions = freshQuestions.length > 0 ? freshQuestions : room.questions; // Keep existing if none found
        room.status = 'lobby';
        room.currentQuestionIndex = -1;
        room.players.forEach(p => {
          p.score = 0;
          p.correctAnswers = 0;
          p.ready = p.socketId === room.hostSocketId; // Host ready, others reset
        });

        io.to(room.code).emit('room:updated', room);
        io.to(room.code).emit('room:message', {
          sender: 'System',
          message: 'The room has been reset. Ready up for the next match!',
          timestamp: Date.now()
        });
      }).catch(err => {
        console.error(err);
      });
    });

    // ==========================================
    // 11. LEAVE ROOM & DISCONNECTS
    // ==========================================
    const leaveRoom = (roomCode, socketId) => {
      const room = rooms[roomCode?.toUpperCase()];
      if (!room) return;

      const playerIndex = room.players.findIndex(p => p.socketId === socketId);
      if (playerIndex === -1) return;

      const player = room.players[playerIndex];
      room.players.splice(playerIndex, 1);

      console.log(`${player.username} left room ${room.code}`);

      // Broadcast system message
      io.to(room.code).emit('room:message', {
        sender: 'System',
        message: `${player.username} has left the room.`,
        timestamp: Date.now()
      });

      // If room is empty, clear it
      if (room.players.length === 0) {
        if (room.timerInterval) clearInterval(room.timerInterval);
        delete rooms[room.code];
        console.log(`Room ${room.code} is empty. Deleted.`);
        return;
      }

      // If host left, designate a new host
      if (room.hostSocketId === socketId) {
        const nextPlayer = room.players[0];
        room.hostId = nextPlayer.id;
        room.hostSocketId = nextPlayer.socketId;
        nextPlayer.ready = true; // Host is always ready
        
        io.to(room.code).emit('room:message', {
          sender: 'System',
          message: `${nextPlayer.username} is now the host.`,
          timestamp: Date.now()
        });
        
        console.log(`Host left Room ${room.code}. New host: ${nextPlayer.username}`);
      }

      io.to(room.code).emit('room:updated', room);
    };

    socket.on('room:leave', (data) => {
      const { roomCode } = data;
      leaveRoom(roomCode, socket.id);
      socket.leave(roomCode);
      socket.emit('room:left', { success: true });
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      io.emit('online:count', io.engine.clientsCount);

      // Find rooms where player was present and trigger leave room
      Object.keys(rooms).forEach(roomCode => {
        const playerInRoom = rooms[roomCode].players.find(p => p.socketId === socket.id);
        if (playerInRoom) {
          leaveRoom(roomCode, socket.id);
        }
      });
    });
  });
};

module.exports = socketHandler;
