const express = require("express");
const protect = require("../../middlewares/authMiddleware");
const upload = require("../../config/multer");

const {
  createProject,
  getMyProjects,
  getById,
  getByUser,
  requestJoin,
  listJoinRequests,
  respondJoinRequest,
  feedFromFollowing,
  updateProject,
  deleteProject,
  listAll,
} = require("../../controllers/projectcontroller");

const router = express.Router();

/**
 * Specific routes come BEFORE /:id
 */

// Create project
router.post("/create", protect, upload.single("photo"), createProject);

// Current user's projects
router.get("/mine", protect, getMyProjects);

// Feed
router.get("/feed/following", protect, feedFromFollowing);

// By user
router.get("/by-user/:userId", protect, getByUser);
router.get("/user/:userId", protect, getByUser); // legacy alias

// Join requests
router.post("/:id/request", protect, requestJoin);
router.get("/:id/requests", protect, listJoinRequests);
router.post("/requests/:requestId/accept", protect, (req, res) =>
  respondJoinRequest(req, res, "accept")
);
router.post("/requests/:requestId/reject", protect, (req, res) =>
  respondJoinRequest(req, res, "reject")
);

// Public list
router.get("/", protect, listAll);

// Single project
router.get("/:id", protect, getById);
router.put("/:id", protect, upload.single("photo"), updateProject);
router.delete("/:id", protect, deleteProject);

module.exports = router;
