import User from "../models/user.js";
import bcrypt from "bcrypt";
import JWT from "jsonwebtoken";

export const registerController = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        error: "Please fill all the fields"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        error: "Email already registered"
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    const newUser = await new User({
      name,
      email,
      password: hashPassword,
      role: "user"
    }).save();

    return res.status(201).json({
      success: true,
      message: "User has been created"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create user"
    });
  }
};

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Please fill all the fields"
      });
    }

    const userEmail = await User.findOne({ email });

    if (!userEmail) {
      return res.status(400).json({
        error: "Please Register First"
      });
    }

    const userPassword = await bcrypt.compare(password, userEmail.password);

    if (!userPassword) {
      return res.status(400).json({
        error: "Please provide correct password"
      });
    }

    const token = JWT.sign(
      {
        id: userEmail._id,
        role: userEmail.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login Successfully",
      token,
      user: {   
        name: userEmail.name,
        email: userEmail.email,
        role: userEmail.role
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error in API"
    });
  }
};