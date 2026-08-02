import mongoose from "mongoose";

const adoptionRequestSchema = new mongoose.Schema(
  {
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },
    petName: {
      type: String,
      required: true,
    },
    petImage: {
      type: String,
      required: true,
    },
    userId: {
      type: String,
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    ownerId: {
      type: String,
      required: true,
    },
    ownerEmail: {
      type: String,
      required: true,
    },
    pickupDate: {
      type: Date,
      required: [true, "Pickup date is required"],
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for query performance
adoptionRequestSchema.index({ petId: 1 });
adoptionRequestSchema.index({ userId: 1 });
adoptionRequestSchema.index({ ownerId: 1 });

const AdoptionRequest = mongoose.model("AdoptionRequest", adoptionRequestSchema);

export default AdoptionRequest;
