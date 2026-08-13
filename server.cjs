
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PRESENCE_PORT || 8080);
const wss = new WebSocketServer({ port: PORT });
const clients = new Set();

function broadcast() {
  const count = clients.size;
  const message = JSON.stringify({ type: 'presence', count });
  for (const ws of clients) {
    if (ws.readyState === 1) ws.send(message);
  }
  console.log(`Online: ${count}`);
}

wss.on('connection', (ws) => {
  clients.add(ws);
  broadcast();

  ws.on('close', () => {
    clients.delete(ws);
    broadcast();
  });

  ws.on('error', () => {
    clients.delete(ws);
    broadcast();
  });
});

console.log(`Truck Wala presence server running on ws://localhost:${PORT}`);
