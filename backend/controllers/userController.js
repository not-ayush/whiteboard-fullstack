const express = require("express");
const UserModel = require("../models/userModel");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const createUser = async (req, res) => {
  try {
    let { name, email, password } = req.body;
    const newUser = await UserModel.register(name, email, password);
    res.status(201).json({ message: "User registered successfully", newUser });
  } catch (error) {
    console.error("Error creating user:", error);
    if (
      // validation errors
      error.message.includes("Invalid email format") ||
      error.message.includes("Password is not strong enough") ||
      error.message.includes("Email already in use")
    ) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await UserModel.loginUser(email, password);
    if (user) {
      const token = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET);
      res.status(200).json({ message: "Login successful", token });
    } else {
      res.status(401).json({
        message: "Invalid email or password",
      });
    }
  } catch (error) {
    console.error("Error logging in user:", error);
    res.status(500).json({ message: error.message });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const email = req.user.email;
    const user = await UserModel.getUser(email);
    if (user) {
      res.status(200).json({ user });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createUser, loginUser, getUserProfile };

