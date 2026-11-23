import { io } from 'socket.io-client';

const url = process.argv[2] ?? 'http://localhost:3000';
const token = process.argv[3];

const socket = io(url, { auth: token ? { token } : {}, reconnection: false, timeout: 4000 });

socket.on('connect', () => console.log('✅ Conectado, id:', socket.id));
socket.on('connect_error', (e) => {
  console.log('❌ No conectó:', e.message);
  process.exit(1);
});
socket.onAny((event, payload) => console.log('📩', event, JSON.stringify(payload).slice(0, 200)));

setTimeout(() => process.exit(0), 60000);