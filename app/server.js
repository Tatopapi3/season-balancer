// Local web server: node server.js
import http from "node:http";
import handler from "./src/http.js";

const PORT = Number(process.env.PORT) || 3000;
http.createServer(handler).listen(PORT, () => console.log(`Season Balancer running at http://localhost:${PORT}`));
