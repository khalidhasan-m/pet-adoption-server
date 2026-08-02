import express from "express";
import Pet from "../models/Pet.js";
import AdoptionRequest from "../models/AdoptionRequest.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// GET /api/pets - Get all pets (Public) with search, filter, sort
router.get("/", async (req, res) => {
  try {
    const { search, species, sort, page = 1, limit = 12 } = req.query;
    const query = { status: "available" };

    // Search by name using $regex
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    // Filter by species using $in
    if (species) {
      const speciesArray = species.split(",").map((s) => s.trim());
      query.species = { $in: speciesArray };
    }

    // Sorting
    let sortObj = { createdAt: -1 }; // default: newest first
    if (sort === "price_asc") sortObj = { adoptionFee: 1 };
    else if (sort === "price_desc") sortObj = { adoptionFee: -1 };
    else if (sort === "age_asc") sortObj = { age: 1 };
    else if (sort === "age_desc") sortObj = { age: -1 };
    else if (sort === "name_asc") sortObj = { name: 1 };
    else if (sort === "name_desc") sortObj = { name: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Pet.countDocuments(query);
    const pets = await Pet.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: pets,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get pets error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch pets." });
  }
});

// GET /api/pets/featured - Get 6 random available pets (Public)
router.get("/featured", async (req, res) => {
  try {
    const pets = await Pet.aggregate([
      { $match: { status: "available" } },
      { $sample: { size: 6 } },
    ]);
    res.json({ success: true, data: pets });
  } catch (error) {
    console.error("Get featured pets error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch featured pets." });
  }
});

// GET /api/pets/my-listings - Get current user's pet listings (Private)
router.get("/my-listings", protect, async (req, res) => {
  try {
    const pets = await Pet.find({ ownerId: req.user.id }).sort({ createdAt: -1 });

    const totalListings = pets.length;
    const available = pets.filter((p) => p.status === "available").length;
    const adopted = pets.filter((p) => p.status === "adopted").length;

    res.json({
      success: true,
      data: pets,
      stats: { totalListings, available, adopted },
    });
  } catch (error) {
    console.error("Get my listings error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch your listings." });
  }
});

// GET /api/pets/:id - Get single pet details (Public)
router.get("/:id", async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ success: false, message: "Pet not found." });
    }
    res.json({ success: true, data: pet });
  } catch (error) {
    console.error("Get pet error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch pet details." });
  }
});

// POST /api/pets - Create new pet listing (Private)
router.post("/", protect, async (req, res) => {
  try {
    const petData = {
      ...req.body,
      ownerId: req.user.id,
      ownerEmail: req.user.email,
      status: "available",
    };

    const pet = await Pet.create(petData);
    res.status(201).json({ success: true, data: pet, message: "Pet listed successfully!" });
  } catch (error) {
    console.error("Create pet error:", error);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }
    res.status(500).json({ success: false, message: "Failed to create pet listing." });
  }
});

// PUT /api/pets/:id - Update pet (Private, owner only)
router.put("/:id", protect, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ success: false, message: "Pet not found." });
    }

    if (pet.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only update your own listings." });
    }

    // Don't allow changing owner fields
    const { ownerId, ownerEmail, ...updateData } = req.body;
    const updatedPet = await Pet.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updatedPet, message: "Pet updated successfully!" });
  } catch (error) {
    console.error("Update pet error:", error);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }
    res.status(500).json({ success: false, message: "Failed to update pet." });
  }
});

// DELETE /api/pets/:id - Delete pet (Private, owner only)
router.delete("/:id", protect, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ success: false, message: "Pet not found." });
    }

    if (pet.ownerId !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only delete your own listings." });
    }

    // Also delete all adoption requests for this pet
    await AdoptionRequest.deleteMany({ petId: pet._id });
    await Pet.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Pet deleted successfully!" });
  } catch (error) {
    console.error("Delete pet error:", error);
    res.status(500).json({ success: false, message: "Failed to delete pet." });
  }
});

export default router;
