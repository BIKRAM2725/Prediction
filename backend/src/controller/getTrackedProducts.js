import TrackedProduct
from "../models/TrackedProduct.js";

export const getTrackedProducts =
async (req, res) => {

    try {

        const products = await TrackedProduct.find().sort({ lastChecked: -1 });

        return res.status(200).json({

            success: true,

            count: products.length,

            products
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Server Error"
        });
    }
};