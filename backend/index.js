const express = require("express");
const app = express();
const userRoutes = require("./routes/userRoute");
const canvasRoutes = require("./routes/canvasRoute");
const cors = require("cors");
const connectDB = require("./db");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { getCanvasByIdForUser, updateCanvasForUser } = require("./controllers/canvasController");
require("dotenv").config();

connectDB();

app.use(express.json());
app.use(cors());
app.use("/users", userRoutes);
app.use("/canvases", canvasRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

io.use((socket, next) => {
  const authHeader = socket.handshake.headers.authorization;
  const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.replace("Bearer ", "") : null;
  const token = socket.handshake.auth?.token || bearerToken;

  if (!token) {
    return next(new Error("Unauthorized: no token provided"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.email) {
      return next(new Error("Unauthorized"));
    }
    socket.user = decoded;
    next();
  } catch (error) {
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  socket.on("joinRoom", async ({ canvasId }) => {
    if (!canvasId) {
      socket.emit("error", { message: "canvasId is required" });
      return;
    }

    try {
      const canvas = await getCanvasByIdForUser(canvasId, socket.user.email);
      if (!canvas) {
        socket.emit("error", { message: "Canvas not found" });
        return;
      }

      socket.join(canvasId);
      socket.emit("canvasData", { canvas });
    } catch (error) {
      const message = error.message || "Failed to join room";
      socket.emit("error", { message });
    }
  });

  socket.on("updateCanvas", async ({ canvasId, elements }) => {
    if (!canvasId || !Array.isArray(elements)) {
      socket.emit("error", { message: "canvasId and elements are required" });
      return;
    }

    try {
      const updatedCanvas = await updateCanvasForUser(canvasId, elements, socket.user.email);
      socket.broadcast.to(canvasId).emit("canvasUpdated", { canvas: updatedCanvas });
    } catch (error) {
      const message = error.message || "Failed to update canvas";
      socket.emit("error", { message });
    }
  });
});

app.get("/", (req, res) => {
  setTimeout(() => {
    res.json("This is the home page");
    res.end();
  }, 1000);
});

server.listen(3030, () => {
  console.log("server running");
});

