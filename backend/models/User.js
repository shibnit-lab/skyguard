const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['user', 'pilot', 'medical', 'admin', 'crew'],
        default: 'user',
    },
    employeeId: {
        type: String,
        required: true,
        unique: true,
    },
    agency: {
        type: String,
        required: true,
    },
    designation: {
        type: String,
    },
    bloodGroup: {
        type: String,
    },
    phone: {
        type: String,
    },
    address: {
        type: String,
    },
    aviationDivision: {
        type: String,
    },
    age: {
        type: Number,
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
    },
    department: {
        type: String,
    },
    experience: {
        type: Number,
    },
    emergencyContact: {
        type: String,
    },
    licenseNumber: {
        type: String,
    },
    baseStation: {
        type: String, // e.g., JFK, DXB
    },
    medicalClass: {
        type: String, // e.g., Class 1, Class 2
    },
    status: {
        type: String,
        default: 'Active',
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('User', userSchema);
