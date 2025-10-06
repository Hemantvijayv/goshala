import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // "money", "food", or "adoption"

    // Common Fields
    name: String,
    address: String,

    // Money Donation
    amount: Number,
    method: String,

    // Food Donation
    foodType: String,
    quantity: String,

    // Cow Adoption
    goshala: String,

    // Optional photo upload
    photo: String,
  },
  { timestamps: true }
);

const Donation = mongoose.model("Donation", donationSchema);

export default Donation;
