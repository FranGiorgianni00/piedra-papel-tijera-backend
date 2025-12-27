 const express = require('express');
const router = express.Router();

console.log('Router de gamerooms cargado');

const gamerooms = {}; // Aquí guardamos las gamerooms

// Ruta para crear una gameroom
router.post('/', (req, res) => {
  const { playerId, playerName } = req.body;

  if (!playerId || !playerName) {
    return res.status(400).json({ error: 'Faltan datos del jugador' });
  }

  const roomId = Date.now().toString();
  gamerooms[roomId] = {
  creator: { id: playerId, name: playerName },
  currentGame: {
    [playerId]: {
      name: playerName,
      choice: null,
      online: true,
    }
  },
  score: { jugador1: 0, jugador2: 0 },
};

  res.status(201).json({ message: 'Gameroom creada', roomId });
});

// Ruta para listar todas las gamerooms
router.get('/', (req, res) => {
  res.json(gamerooms);
});

// Ruta para unirse a una gameroom
router.post('/:roomId/join', (req, res) => {
  console.log('Intento de join a room:', req.params.roomId);

  const { roomId } = req.params;
  const { playerId, playerName } = req.body;

  const room = gamerooms[roomId];

  if (!room) {
    return res.status(404).json({ error: 'Room no encontrada' });
  }

  if (room.currentGame[playerId]) {
    return res.status(400).json({ error: 'El jugador ya está en la gameroom' });
  }

  room.currentGame[playerId] = {
    name: playerName,
    choice: null,
    online: true,
  };

  res.status(200).json({ message: 'Jugador agregado a la gameroom', room });
});

// Ruta para registrar la elección de un jugador
router.post('/:roomId/play', (req, res) => {
  const { roomId } = req.params;
  const { playerId, choice } = req.body;

  if (!gamerooms[roomId]) {
    return res.status(404).json({ error: 'Room no encontrada' });
  }

  if (!['piedra', 'papel', 'tijera'].includes(choice)) {
    return res.status(400).json({ error: 'Elección inválida' });
  }

  const room = gamerooms[roomId];

  // Verificar si el jugador está en la gameroom
  if (!room.currentGame[playerId]) {
    return res.status(400).json({ error: 'El jugador no está en la gameroom' });
  }

  room.currentGame[playerId].choice = choice;

  res.status(200).json({ message: 'Elección registrada', room });
});

// Ruta para determinar el ganador
router.post('/:roomId/determine-winner', (req, res) => {
  const { roomId } = req.params;
  const room = gamerooms[roomId];

  if (!room) {
    return res.status(404).json({ error: 'Room no encontrada' });
  }

  const choices = Object.values(room.currentGame).map(player => player.choice);
  
  if (choices.includes(null)) {
    return res.status(400).json({ error: 'Ambos jugadores deben hacer su elección' });
  }

  const [player1, player2] = choices;
  let winner;

  if (player1 === player2) {
    winner = 'Empate';
  } else if (
    (player1 === 'piedra' && player2 === 'tijera') ||
    (player1 === 'papel' && player2 === 'piedra') ||
    (player1 === 'tijera' && player2 === 'papel')
  ) {
    winner = 'Jugador 1';
    room.score.jugador1 += 1;
  } else {
    winner = 'Jugador 2';
    room.score.jugador2 += 1;
  }

  res.status(200).json({ message: 'Ronda terminada', winner, score: room.score });
});

module.exports = router;
