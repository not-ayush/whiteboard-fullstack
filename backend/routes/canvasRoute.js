const express = require("express");
const router = express.Router();

const { createCanvas, getAllCanvases, getCanvasById, updateCanvas, shareCanvas, deleteCanvas } = require("../controllers/canvasController");
const { authenticateUser } = require("../middlewares/authenticate");

router.post("/dashboard", authenticateUser, createCanvas);

router.get("/dashboard", authenticateUser, getAllCanvases);

router.get("/:id", authenticateUser, getCanvasById);

router.put("/:id", authenticateUser, updateCanvas);

router.post("/:id/share", authenticateUser, shareCanvas);

router.delete("/:id", authenticateUser, deleteCanvas);

module.exports = router;

