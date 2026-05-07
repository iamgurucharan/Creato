const Task = require("../models/Task");

const getDashboard = async (req, res) => {
  const taskFilter = req.user.role === "Admin" ? {} : { assignedTo: req.user._id };

  const tasks = await Task.find(taskFilter);
  const now = new Date();

  const summary = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "Todo").length,
    inProgress: tasks.filter((t) => t.status === "In Progress").length,
    done: tasks.filter((t) => t.status === "Done").length,
    overdue: tasks.filter((t) => t.status !== "Done" && new Date(t.dueDate) < now).length,
  };

  return res.status(200).json(summary);
};

module.exports = { getDashboard };
