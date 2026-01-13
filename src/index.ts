// console.log("Hello via Bun!");

import { createServer } from "./server";

const server = createServer();

console.log(`Server running on port ${server.port}`);
