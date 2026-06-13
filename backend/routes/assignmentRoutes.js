const express = require('express');
const router = express.Router();
const { getAssignments, getMyAssignments, submitTestResult, createAssignment } = require('../controllers/assignmentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAssignments);
router.get('/my', protect, getMyAssignments);
router.post('/', protect, createAssignment);
router.put('/:id/result', protect, submitTestResult);

module.exports = router;
