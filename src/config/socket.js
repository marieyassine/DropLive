const { Server } = require("socket.io");
const initSocket = (server) => {
    const io = new Server(server);
    io.on("connection", (socket) => {
        console.log("User connected:", socket.id);
        io.emit("online_users", io.sockets.sockets.size);
        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id);
            io.emit("online_users", io.sockets.sockets.size);  });
    });
    return io;};

module.exports = initSocket;