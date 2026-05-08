import OTP from "../models/otpModel.js";

export const verifyOTPController = async (req, res) => {
  const { email, otp } = req.body;

  const record = await OTP.findOne({ email, otp: Number(otp), });

  if (!record) {
    return res.status(400).json({
      error: "Invalid or expired OTP"
    });
  }

  // OTP delete after success
  // await OTP.deleteOne({ email });

  res.json({
    success: true,
    message: "OTP verified"
  });
};