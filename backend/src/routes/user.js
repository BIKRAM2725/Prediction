import express from "express";

import { registerController } from "../controller/user.js";
import { loginController } from "../controller/user.js";

import { sendOTPController } from "../controller/sendOTPController.js";
import { verifyOTPController } from "../controller/verifyOTPController.js";

import { resetPasswordController } from "../controller/resetPasswordController.js";


const app = express.Router();

app.post('/register', registerController);
app.post('/login', loginController);

app.post('/send-otp', sendOTPController);
app.post('/verify-otp', verifyOTPController);

app.post("/reset-password", resetPasswordController);

export default app;