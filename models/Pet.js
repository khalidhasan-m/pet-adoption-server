import mongoose from "mongoose";

const petSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Pet name is required"],
      trim: true,
    },
    species: {
      type: String,
      required: [true, "Species is required"],
      enum: ["Dog", "Cat", "Bird", "Rabbit", "Fish", "Hamster", "Turtle", "Other"],
    },
    breed: {
      type: String,
      required: [true, "Breed is required"],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: 0,
    },
    gender: {
      type: String,
      required: [true, "Gender is required"],
      enum: ["Male", "Female"],
    },
    image: {
      type: String,
      required: [true, "Image URL is required"],
    },
    healthStatus: {
      type: String,
      required: [true, "Health status is required"],
      trim: true,
    },
    vaccinationStatus: {
      type: String,
      required: [true, "Vaccination status is required"],
      enum: ["Up to date", "Partial", "None"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    adoptionFee: {
      type: Number,
      required: [true, "Adoption fee is required"],
      min: 0,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    ownerEmail: {
      type: String,
      required: true,
    },
    ownerId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["available", "adopted"],
      default: "available",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for search and filter performance
petSchema.index({ name: "text" });
petSchema.index({ species: 1 });
petSchema.index({ status: 1 });
petSchema.index({ ownerId: 1 });

const Pet = mongoose.model("Pet", petSchema);

export default Pet;
