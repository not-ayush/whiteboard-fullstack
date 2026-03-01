const express = require("express");
const CanvasModel = require("../models/canvasModel");

const getCanvasByIdForUser = async (id, email) => {
  return CanvasModel.getCanvasById(id, email);
};

const updateCanvasForUser = async (id, elements, email) => {
  return CanvasModel.updateCanvas(id, elements, email);
};

const createCanvas = async (req, res) => {
  try {
    const email = req.user.email;
    const { name } = req.body;
    const newCanvas = await CanvasModel.createCanvas(email, name);
    res.status(201).json(newCanvas);
  } catch (error) {
    console.error("Error creating canvas:", error);
    res.status(500).json({ message: error.message });
  }
};

const getAllCanvases = async (req, res) => {
  try {
    const email = req.user.email;
    const canvases = await CanvasModel.getAllCanvases(email);
    res.status(200).json({ canvases });
  } catch (error) {
    console.error("Error fetching canvases:", error);
    res.status(500).json({ message: error.message });
  }
};

const getCanvasById = async (req, res) => {
  try {
    const { id } = req.params;
    const email = req.user.email;
    const canvas = await getCanvasByIdForUser(id, email);
    if (canvas) {
      res.status(200).json({ canvas });
    } else {
      res.status(404).json({ message: "Canvas not found" });
    }
  } catch (error) {
    console.error("Error fetching canvas:", error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

const updateCanvas = async (req, res) => {
  try {
    const { id } = req.params;
    const { elements } = req.body;
    const email = req.user.email;
    const updatedCanvas = await updateCanvasForUser(id, elements, email);
    res.status(200).json({ message: "Canvas updated successfully", updatedCanvas });
  } catch (error) {
    console.error("Error updating canvas:", error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

const shareCanvas = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;
    const userEmail = req.user.email;
    const sharedCanvas = await CanvasModel.shareCanvas(id, email, userEmail);
    res.status(200).json({ message: "Canvas shared successfully", sharedCanvas });
  } catch (error) {
    console.error("Error sharing canvas:", error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

const deleteCanvas = async (req, res) => {
  try {
    const { id } = req.params;
    const email = req.user.email;
    await CanvasModel.deleteCanvas(id, email);
    res.status(200).json({ message: "Canvas deleted successfully" });
  } catch (error) {
    console.error("Error deleting canvas:", error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ message: error.message });
  }
};

module.exports = {
  createCanvas,
  getAllCanvases,
  getCanvasByIdForUser,
  updateCanvasForUser,
  getCanvasById,
  updateCanvas,
  shareCanvas,
  deleteCanvas,
};

