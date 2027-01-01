
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const { authenticate } = require('../middleware/authenticate');
const { validate } = require('../middleware/validate');

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require('../controllers/task.controller');

const taskId = Joi.object({
  id: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required()
}).unknown(false);

const createTaskBody = Joi.object({
  title: Joi.string().trim().min(1).max(150).required(),
  description: Joi.string().allow(null)
}).unknown(false);

const updateTaskBody = Joi.object({
  title: Joi.string().trim().min(1).max(150),
  description: Joi.string().allow(null),
  status: Joi.string().trim().min(1).max(20)
}).min(1).unknown(false);

router.use(authenticate);
router.get('/', getTasks);
router.post('/', validate({ body: createTaskBody }), createTask);
router.get('/:id', validate({ params: taskId }), getTaskById);
router.patch('/:id', validate({ params: taskId, body: updateTaskBody }), updateTask);
router.put('/:id', validate({ params: taskId, body: updateTaskBody }), updateTask);
router.delete('/:id', validate({ params: taskId }), deleteTask);

module.exports = router;
