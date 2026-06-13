const mongoose = require('mongoose');

const assignmentSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    testType: {
        type: String,
        required: true,
        default: 'Blood Test',
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'flagged'],
        default: 'pending',
    },
    testDate: {
        type: Date,
        required: true,
    },
    assignedDate: {
        type: Date,
        default: Date.now,
    },
    testNotes: {
        type: String,
    },
    resultFile: {
        type: String, // URL to uploaded file
    },
    flaggedReason: {
        type: String,
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('Assignment', assignmentSchema);
