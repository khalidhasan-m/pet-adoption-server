import express from "express";
import AdoptionRequest from "../models/AdoptionRequest.js";
import Pet from "../models/Pet.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// POST /api/adoptions - Submit adoption request (Private)
router.post("/", protect, async (req, res) => {
  try {
    const { petId, pickupDate, message } = req.body;

    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ success: false, message: "Pet not found." });
    }

    // Adoption control: owner cannot adopt own pet
    if (pet.ownerId === req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot adopt your own pet.",
      });
    }

    // Prevent requests for already adopted pets
    if (pet.status === "adopted") {
      return res.status(400).json({
        success: false,
        message: "This pet has already been adopted.",
      });
    }

    // Check if user already has a pending request for this pet
    const existingRequest = await AdoptionRequest.findOne({
      petId,
      userId: req.user.id,
      status: "pending",
    });
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending request for this pet.",
      });
    }

    const adoptionRequest = await AdoptionRequest.create({
      petId: pet._id,
      petName: pet.name,
      petImage: pet.image,
      userId: req.user.id,
      userName: req.user.name,
      userEmail: req.user.email,
      ownerId: pet.ownerId,
      ownerEmail: pet.ownerEmail,
      pickupDate,
      message: message || "",
      status: "pending",
    });

    res.status(201).json({
      success: true,
      data: adoptionRequest,
      message: "Adoption request submitted successfully!",
    });
  } catch (error) {
    console.error("Create adoption request error:", error);
    res.status(500).json({ success: false, message: "Failed to submit adoption request." });
  }
});

// GET /api/adoptions/my-requests - Get current user's adoption requests (Private)
router.get("/my-requests", protect, async (req, res) => {
  try {
    const requests = await AdoptionRequest.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, data: requests });
  } catch (error) {
    console.error("Get my requests error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch your requests." });
  }
});

// GET /api/adoptions/pet/:petId - Get all requests for a pet (Private, owner only)
router.get("/pet/:petId", protect, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.petId);
    if (!pet) {
      return res.status(404).json({ success: false, message: "Pet not found." });
    }

    if (pet.ownerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only view requests for your own pets.",
      });
    }

    const requests = await AdoptionRequest.find({ petId: req.params.petId }).sort({
      createdAt: -1,
    });
    res.json({ success: true, data: requests });
  } catch (error) {
    console.error("Get pet requests error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch requests." });
  }
});

// PATCH /api/adoptions/:id/approve - Approve adoption request (Private, owner only)
router.patch("/:id/approve", protect, async (req, res) => {
  try {
    const request = await AdoptionRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found." });
    }

    // Verify pet ownership
    const pet = await Pet.findById(request.petId);
    if (!pet || pet.ownerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only approve requests for your own pets.",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been processed.",
      });
    }

    // Approve this request
    request.status = "approved";
    await request.save();

    // Reject all other pending requests for this pet
    await AdoptionRequest.updateMany(
      { petId: request.petId, _id: { $ne: request._id }, status: "pending" },
      { status: "rejected" }
    );

    // Mark pet as adopted
    pet.status = "adopted";
    await pet.save();

    res.json({
      success: true,
      data: request,
      message: "Adoption request approved! Pet is now marked as adopted.",
    });
  } catch (error) {
    console.error("Approve request error:", error);
    res.status(500).json({ success: false, message: "Failed to approve request." });
  }
});

// PATCH /api/adoptions/:id/reject - Reject adoption request (Private, owner only)
router.patch("/:id/reject", protect, async (req, res) => {
  try {
    const request = await AdoptionRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found." });
    }

    const pet = await Pet.findById(request.petId);
    if (!pet || pet.ownerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only reject requests for your own pets.",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been processed.",
      });
    }

    request.status = "rejected";
    await request.save();

    res.json({
      success: true,
      data: request,
      message: "Adoption request rejected.",
    });
  } catch (error) {
    console.error("Reject request error:", error);
    res.status(500).json({ success: false, message: "Failed to reject request." });
  }
});

// DELETE /api/adoptions/:id - Cancel adoption request (Private, requester only)
router.delete("/:id", protect, async (req, res) => {
  try {
    const request = await AdoptionRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found." });
    }

    if (request.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only cancel your own requests.",
      });
    }

    await AdoptionRequest.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Adoption request cancelled." });
  } catch (error) {
    console.error("Cancel request error:", error);
    res.status(500).json({ success: false, message: "Failed to cancel request." });
  }
});

export default router;
