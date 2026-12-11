import http from "http";
import app, { port } from "./app.js";
import { initSocket } from "./socket.js";

const server = http.createServer(app);
initSocket(server);

server.listen(port, () => {
  console.log(`TaskFlow app is running on port ${port}: http://localhost:${port}`);
});
