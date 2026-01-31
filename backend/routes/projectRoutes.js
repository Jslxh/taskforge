const express = require('express')
const { createProject, getProjects } = require('../controllers/projectControllers')
const { protect } = require('../middleware/authMiddleware')
const { authorizeRoles } = require("../middleware/roleMiddleware")
const router = express.Router()

router.post("/", protect, authorizeRoles("admin", "manager"), createProject)
router.get("/", protect, authorizeRoles("admin", "manager"), getProjects)
module.exports = router