
const prisma = require('../config/prisma');

const createTask = async (req, res) => {
  try {
    const task = await prisma.task.create({
      data: {
        ...req.body,
        userId: req.user.id
      }
    });

    return res.status(201).json({
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};

const getTasks = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ data: tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ data: task });
  } catch (error) {
    console.error('Get task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await prisma.task.update({
      where: { id: req.params.id, userId: req.user.id },
      data: req.body
    });
    return res.status(200).json({ message: 'Task updated successfully', data: task });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Task not found' });
    }
    console.error('Update task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteTask = async (req, res) => {
  try {
    await prisma.task.delete({
      where: { id: req.params.id, userId: req.user.id }
    });
    return res.status(204).end();
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Task not found' });
    }
    console.error('Delete task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
