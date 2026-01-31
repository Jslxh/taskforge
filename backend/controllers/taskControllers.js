const Task = require("../models/Task");
const User = require("../models/User");
const Project = require("../models/project");
const createTask = async (req, res) => {
  try {
    const { title, description, projectId, assignedTo } = req.body;
    if (!title || !projectId || !assignedTo) {
      return res.status(400).json({ msg: "Required fiels missing" });
    }
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ msg: "Project not found" });
    }
    const employee = await User.findById(assignedTo);
    if (!employee || employee.role !== "employee") {
      return res.status(400).json({ msg: "Invalid employee selected" });
    }

    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignedTo,
      createdBy: req.user._id,
    });
    res.status(201).json({
      msg: "Task created successfully",
      task,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: err.message });
  }
};
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { taskId } = req.params;
    if (!["todo", "in-progress", "completed"].includes(status)) {
      return res.status(400).json({ msg: "Invalid status value" });
    }
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ msg: "Task not found" });
    }
    // employee: can update only their tasks
    if (req.user.role === "employee") {
      if (
        !task.assignedTo ||
        task.assignedTo.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ msg: "Not authorized to update this task" });
      }
    }
    //manager: can update only the tasks they created
    if (req.user.role === "manager") {
      if (
        !task.createdBy ||
        task.createdBy.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ msg: "Not authorized to update this task" });
      }
    }

    task.status = status;
    await task.save();
    res.status(200).json({
      msg: "Task status updated",
      task,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: err.message });
  }
};
module.exports = { createTask, updateTaskStatus };
