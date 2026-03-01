const mongoose = require("mongoose");

const canvasSchema = new mongoose.Schema(
  {
    owner: { type: String, required: true },
    shared: [{ type: String }],
    name: { type: String, required: true },
    elements: [{ type: mongoose.Schema.Types.Mixed }],
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    collection: "canvases",
  },
);

canvasSchema.statics.createCanvas = async function (email, name) {
  try {
    const canvas = new this({ owner: email, name, elements: [] });
    return await canvas.save();
  } catch (error) {
    throw new Error("Error creating canvas: " + error.message);
  }
};

canvasSchema.statics.getAllCanvases = async function (email) {
  try {
    return await this.find({ $or: [{ owner: email }, { shared: email }] }, "_id name owner shared");
  } catch (error) {
    throw new Error("Error fetching canvases: " + error.message);
  }
};

canvasSchema.statics.getCanvasById = async function (id, userEmail) {
  try {
    const canvas = await this.findById(id);
    if (!canvas) return null;

    const isOwner = canvas.owner === userEmail;
    const isShared = canvas.shared.includes(userEmail);

    if (!isOwner && !isShared) {
      const error = new Error("Forbidden: You don't have access to this canvas");
      error.statusCode = 403;
      throw error;
    }

    return canvas;
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error("Error fetching canvas: " + error.message);
  }
};

canvasSchema.statics.updateCanvas = async function (id, elements, userEmail) {
  try {
    const canvas = await this.findById(id);
    if (!canvas) {
      throw new Error("Canvas not found");
    }

    const isOwner = canvas.owner === userEmail;
    const isShared = canvas.shared.includes(userEmail);

    if (!isOwner && !isShared) {
      const error = new Error("Forbidden: You don't have permission to update this canvas");
      error.statusCode = 403;
      throw error;
    }

    canvas.elements = elements;
    return await canvas.save();
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error("Error updating canvas: " + error.message);
  }
};

canvasSchema.statics.shareCanvas = async function (id, email, userEmail) {
  try {
    const canvas = await this.findById(id);
    if (!canvas) {
      throw new Error("Canvas not found");
    }

    if (canvas.owner !== userEmail) {
      const error = new Error("Forbidden: Only the owner can share this canvas");
      error.statusCode = 403;
      throw error;
    }

    if (!canvas.shared.includes(email)) {
      canvas.shared.push(email);
      return await canvas.save();
    }
    return canvas;
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error("Error sharing canvas: " + error.message);
  }
};

canvasSchema.statics.deleteCanvas = async function (id, userEmail) {
  try {
    const canvas = await this.findById(id);
    if (!canvas) {
      throw new Error("Canvas not found");
    }

    if (canvas.owner !== userEmail) {
      const error = new Error("Forbidden: Only the owner can delete this canvas");
      error.statusCode = 403;
      throw error;
    }

    await this.deleteOne({ _id: id });
    return { message: "Canvas deleted successfully" };
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error("Error deleting canvas: " + error.message);
  }
};

const Canvas = mongoose.model("Canvas", canvasSchema);

module.exports = Canvas;

