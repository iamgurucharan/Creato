const Project = require("../models/Project");
const User = require("../models/User");

const createProject = async (req, res) => {
  const { name, description, team = [], status } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Project name is required" });
  }

  const teamIds = Array.isArray(team) ? team : [];
  const allTeamMembers = await User.find({ _id: { $in: teamIds } }).select("_id");
  if (allTeamMembers.length !== teamIds.length) {
    return res.status(400).json({ message: "One or more team members are invalid" });
  }

  const project = await Project.create({
    name,
    description: description || "",
    owner: req.user._id,
    team: [...new Set([req.user._id.toString(), ...teamIds])],
    status: ["Planning", "Active", "Completed"].includes(status) ? status : "Planning",
  });

  return res.status(201).json(project);
};

const getProjects = async (req, res) => {
  const query = req.user.role === "Admin"
    ? {}
    : { $or: [{ owner: req.user._id }, { team: req.user._id }] };

  const projects = await Project.find(query)
    .populate("owner", "name email role")
    .populate("team", "name email role")
    .sort({ createdAt: -1 });

  return res.status(200).json(projects);
};

const addTeamMember = async (req, res) => {
  const { projectId } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  const member = await User.findById(userId);
  if (!member) {
    return res.status(404).json({ message: "User not found" });
  }

  if (!project.team.map(String).includes(userId)) {
    project.team.push(userId);
    await project.save();
  }

  const populated = await project.populate("team", "name email role");
  return res.status(200).json(populated);
};

module.exports = { createProject, getProjects, addTeamMember };
