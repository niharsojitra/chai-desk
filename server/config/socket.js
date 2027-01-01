import { Server } from 'socket.io';

let io;
export const initSocket = httpServer => {
  io = new Server(httpServer, {
    cors: {
      origin: ['https://chai-desk-1.onrender.com', 'http://localhost:5173'],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });
};
export const notifyOrders = () => io?.emit('orders'); // tells every open screen to reload orders