// Startup file for cPanel "Setup Node.js App" (Phusion Passenger).
// Set "Application startup file" to: app.cjs
// Every start (and any crash) is written to startup.log in this folder,
// so problems can be read in File Manager without a terminal.
const fs = require("fs");
const path = require("path");
const LOG = path.join(__dirname, "startup.log");
const log = (msg) => { try { fs.appendFileSync(LOG, `[${new Date().toISOString()}] ${msg}\n`); } catch {} };

log(`starting: node ${process.version}, folder ${__dirname}, PORT=${process.env.PORT || "(not set)"}, NODE_ENV=${process.env.NODE_ENV || "(not set)"}`);
process.on("uncaughtException", (err) => { log("CRASH: " + (err && err.stack || err)); process.exit(1); });
process.on("unhandledRejection", (err) => log("UNHANDLED: " + (err && err.stack || err)));

try {
  require.resolve("express");
} catch {
  log("ERROR: Express is not installed. In Setup Node.js App click 'Run NPM Install', then Restart.");
}

try {
  require("./server.js");
  log("server.js loaded OK");
} catch (err) {
  log("ERROR loading server.js: " + (err && err.stack || err));
  throw err;
}
