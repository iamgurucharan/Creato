const express = require("express");
const { createProject, getProjects, addTeamMember } = require("../controllers/projectController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getProjects);
router.post("/", protect, authorize("Admin"), createProject);
router.post("/:projectId/team", protect, authorize("Admin"), addTeamMember);

module.exports = router;
