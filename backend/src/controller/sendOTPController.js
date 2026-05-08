import OTP from "../models/otpModel.js";
import { sendOTPEmail } from "../utils/sendMail.js";

export const sendOTPController = async (req, res) => {
  try {
    const { email } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: "Invalid email format"
      });
    }

    const existing = await OTP.findOne({ email });

    if (existing && Date.now() - existing.createdAt < 60000) {
      return res.status(400).json({
        error: "Please wait 1 minute before requesting new OTP",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);

    await OTP.findOneAndUpdate(
      { email },
      {
        otp,
        createdAt: Date.now(),
      },
      {
        upsert: true,
        // new: true,
         returnDocument: "after",
      }
    );

    await sendOTPEmail(email, otp);

    res.json({ success: true, message: "OTP sent successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
};