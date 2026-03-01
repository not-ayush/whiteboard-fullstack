// schema for user
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validator = require("validator");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "users",
  },
);

userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.statics.register = async function (name, email, password) {
  try {
    if (!name || name.trim() === "") {
      throw new Error("Name is required");
    }
    if (!validator.isEmail(email)) {
      throw new Error("Invalid email format");
    }
    if (!validator.isStrongPassword(password, { minLength: 8, minLowercase: 0, minUppercase: 0, minNumbers: 0, minSymbols: 0 })) {
      throw new Error("Password is not strong enough");
    }

    if (await this.findOne({ email })) {
      throw new Error("Email already in use");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new this({ name, email, password: hashedPassword });
    return await user.save();
  } catch (error) {
    throw new Error("Error registering user: " + error.message);
  }
};

userSchema.statics.loginUser = async function (email, password) {
  try {
    const user = await this.findOne({ email });
    if (user && (await user.comparePassword(password))) {
      return user;
    }
    return null;
  } catch (error) {
    throw new Error("Error logging in user: " + error.message);
  }
};

userSchema.statics.getUser = async function (email) {
  try {
    const user = await this.findOne({ email }).select("-password");
    return user;
  } catch (error) {
    throw new Error("Error fetching user: " + error.message);
  }
};

const UserModel = mongoose.model("User", userSchema);

module.exports = UserModel;

