import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(false);

  const email = localStorage.getItem("resetEmail");
  const otp = localStorage.getItem("resetOTP"); // 🔥 ADD THIS

  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.newPassword || !form.confirmPassword) {
      toast.warning("Please fill all fields");
      return;
    }

    if (form.newPassword.length < 6) {
      toast.warning("Password must be at least 6 characters");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      toast.warning("Passwords do not match");
      return;
    }

    if (!otp) {
      toast.error("OTP missing. Please verify again.");
      navigate("/forgot-password");
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API}/api/auth/reset-password`, {
        email,
        otp, 
        newPassword: form.newPassword,
      });

      toast.success("Password reset successful");

      // cleanup
      localStorage.removeItem("resetEmail");
      localStorage.removeItem("resetOTP");

      navigate("/login");

    } catch (err) {
      toast.error(err.response?.data?.error || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">

        <h2 className="text-2xl font-semibold text-center mb-6">
          Reset Password
        </h2>

        <form onSubmit={handleSubmit}>

          <div className="mb-4">
            <label>New Password:</label>
            <input
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleInput}
              placeholder="Enter new password"
              className="w-full border p-2 rounded mt-1"
            />
          </div>

          <div className="mb-4">
            <label>Confirm Password:</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleInput}
              placeholder="Confirm password"
              className="w-full border p-2 rounded mt-1"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full p-2 rounded text-white ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-indigo-500 hover:bg-indigo-600"
            }`}
          >
            {loading ? "Updating..." : "Reset Password"}
          </button>

        </form>

      </div>
    </div>
  );
};

export default ResetPassword;