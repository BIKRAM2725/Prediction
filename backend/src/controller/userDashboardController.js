import User from "../models/user.js";

export const userDashboardController = async (req, res) =>{

    try{

        const user = await User.findById(req.user.id).select("-password");

        res.json({
            success: true,
            user
        });

    }
    catch(error)
    {
        res.status(500).json({
            error: "Failed to load user dashboard"
        });
    }
};