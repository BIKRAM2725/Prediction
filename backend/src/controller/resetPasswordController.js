import User from "../models/user.js";
import OTP from "../models/otpModel.js";
import bcrypt from "bcrypt";

export const resetPasswordController = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    console.log("RESET BODY:", req.body);

    const record = await OTP.findOne({
      email,
      otp: Number(otp),
    });

    if (!record) {
      return res.status(400).json({
        error: "Invalid or expired OTP",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(newPassword, salt);

    await User.findOneAndUpdate(
      { email },
      { password: hashPassword }
    );

    await OTP.deleteOne({ email });

    return res.json({
      success: true,
      message: "Password reset successful",
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Failed to reset password",
    });
  }
};