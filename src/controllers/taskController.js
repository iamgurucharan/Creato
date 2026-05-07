const Task = require("../models/Task");
const Project = require("../models/Project");

const createTask = async (req, res) => {
  const { title, description, projectId, assignedTo, status, priority, dueDate } = req.body;

  if (!title || !projectId || !assignedTo || !dueDate) {
    return res.status(400).json({ message: "title, projectId, assignedTo and dueDate are required" });
  }

  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  if (!project.team.map(String).includes(String(assignedTo))) {
    return res.status(400).json({ message: "Assigned user must be a project team member" });
  }

  const task = await Task.create({
    title,
    description: description || "",
    project: projectId,
    assignedTo,
    createdBy: req.user._id,
    status: ["Todo", "In Progress", "Done"].includes(status) ? status : "Todo",
    priority: ["Low", "Medium", "High"].includes(priority) ? priority : "Medium",
    dueDate,
  });

  const populatedTask = await task.populate([
    { path: "assignedTo", select: "name email role" },
    { path: "project", select: "name" },
  ]);

  return res.status(201).json(populatedTask);
};

const getTasks = async (req, res) => {
  const query = req.user.role === "Admin" ? {} : { assignedTo: req.user._id };

  const tasks = await Task.find(query)
    .populate("assignedTo", "name email role")
    .populate("project", "name")
    .sort({ createdAt: -1 });

  return res.status(200).json(tasks);
};

const updateTaskStatus = async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  if (!["Todo", "In Progress", "Done"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const task = await Task.findById(taskId);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  if (req.user.role !== "Admin" && String(task.assignedTo) !== String(req.user._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  task.status = status;
  await task.save();

  const populated = await task.populate([
    { path: "assignedTo", select: "name email role" },
    { path: "project", select: "name" },
  ]);

  return res.status(200).json(populated);
};

module.exports = { createTask, getTasks, updateTaskStatus };
