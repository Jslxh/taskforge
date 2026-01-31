const express = require('express')
const { createTask, updateTaskStatus } = require('../controllers/taskControllers')
const { protect } = require('../middleware/authMiddleware')
const { authorizeRoles } = require('../middleware/roleMiddleware')
const router = express.Router()

router.post('/', protect, authorizeRoles('manager'), createTask)
router.put('/:taskId/status', protect, authorizeRoles('manager', 'employee'), updateTaskStatus)

module.exports = router
