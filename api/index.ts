import express from "express";
import app from "../src/runtime.js";

const server = express();
server.use(app);
export default server;
