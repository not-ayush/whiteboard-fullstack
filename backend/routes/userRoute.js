const express = require("express");
const router = express.Router();
const { createUser, loginUser, getUserProfile } = require("../controllers/userController");
const { authenticateUser } = require("../middlewares/authenticate");

router.post("/register", createUser);

router.post("/login", loginUser);

router.get("/profile", authenticateUser, getUserProfile);

module.exports = router;

