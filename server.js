require("dotenv").config();
const errorHandler = require("./src/middlewares/errorHandler");
const express = require("express");
const cors = require("cors");
const http = require("http");
const connectDB = require("./src/config/db");
const itemRoutes = require("./src/routes/itemRoutes");
const initSocket = require("./src/config/socket");
const app = express();
const server = http.createServer(app);
const io = initSocket(server);
app.set("io", io);

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use("/api/items", itemRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);});