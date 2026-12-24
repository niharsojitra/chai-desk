import { Server } from 'socket.io';

let io;
export const initSocket = httpServer => { io = new Server(httpServer); };
export const notifyOrders = () => io?.emit('orders'); // tells every open screen to reload orders
