import mongoose from "mongoose";

const priceHistorySchema = new mongoose.Schema(
  {
    price: {
      type: Number,
      required: true,
    },
    checkedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const trackedProductSchema  = new mongoose.Schema({

    source: {
        type:String,
        required:true,
         enum: ["amazon", "flipkart", "myntra", "ajio","meesho", "other"],
         index: true
    },
    productKey: {
      type: String,
      required: true,
      index: true,
    },
     url: {
      type: String,
      required: true,
      trim: true,
    },
     title: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    currentPrice: {
      type: Number,
      required: true,
    },
    mrp: {
      type: Number,
      default: null,
    },
    // currency: {
    //   type: String,
    //   default: "INR",
    // },
    inStock: {
      type: Boolean,
      default: true,
    },

    history: [priceHistorySchema],

    lastChecked: {
      type: Date,
      default: Date.now,
    },
    // createdBy: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "User",
    //   required: false,
    // },
},
{ timestamps: false }
);

trackedProductSchema.index(
  { source: 1, productKey: 1 },
  { unique: true }
);

export default mongoose.model(
  "TrackedProduct",
  trackedProductSchema
);