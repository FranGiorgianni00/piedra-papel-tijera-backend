 (async () => {
  const fetch = (await import('node-fetch')).default;

  async function createRoom() {
    const response = await fetch('http://localhost:4000/api/gamerooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: '123', playerName: 'Fran' }),
    });

    const data = await response.json();
    console.log(data);
  }

  createRoom();
})();
