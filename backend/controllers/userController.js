const User = require('../models/User');
const Assignment = require('../models/Assignment');

// @desc    Get user data
// @route   GET /api/users/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        console.log('Update Profile Request Body:', req.body); // Debug log
        const user = await User.findById(req.user.id);

        if (user) {
            user.fullName = req.body.fullName || user.fullName;
            user.age = req.body.age || user.age;
            user.gender = req.body.gender || user.gender;
            user.bloodGroup = req.body.bloodGroup || user.bloodGroup;
            user.phone = req.body.phone || user.phone;
            user.email = req.body.email || user.email;
            user.address = req.body.address || user.address;
            user.designation = req.body.designation || user.designation;
            user.agency = req.body.agency || user.agency;
            user.employeeId = req.body.employeeId || user.employeeId;
            user.department = req.body.department || user.department;
            user.aviationDivision = req.body.aviationDivision || user.aviationDivision;
            user.experience = req.body.experience || user.experience;
            user.emergencyContact = req.body.emergencyContact || user.emergencyContact;
            user.licenseNumber = req.body.licenseNumber || user.licenseNumber;
            user.baseStation = req.body.baseStation || user.baseStation;
            user.medicalClass = req.body.medicalClass || user.medicalClass;

            const updatedUser = await user.save();
            res.json({
                _id: updatedUser.id,
                fullName: updatedUser.fullName,
                email: updatedUser.email,
                role: updatedUser.role,
                token: req.headers.authorization.split(' ')[1], // Return existing token
                age: updatedUser.age,
                gender: updatedUser.gender,
                bloodGroup: updatedUser.bloodGroup,
                phone: updatedUser.phone,
                address: updatedUser.address,
                designation: updatedUser.designation,
                agency: updatedUser.agency,
                employeeId: updatedUser.employeeId,
                department: updatedUser.department,
                aviationDivision: updatedUser.aviationDivision,
                experience: updatedUser.experience,
                emergencyContact: updatedUser.emergencyContact,
                licenseNumber: updatedUser.licenseNumber,
                baseStation: updatedUser.baseStation,
                medicalClass: updatedUser.medicalClass
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('Update Profile Error:', error); // Debug log
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users (for admin)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: { $nin: ['admin', 'medical'] } }).select('-password');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user (for admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.fullName = req.body.fullName || user.fullName;
            user.email = req.body.email || user.email;
            user.designation = req.body.designation || user.designation;
            user.department = req.body.department || user.department;
            user.phone = req.body.phone || user.phone;
            user.bloodGroup = req.body.bloodGroup || user.bloodGroup;
            user.experience = req.body.experience || user.experience;
            user.aviationDivision = req.body.aviationDivision || user.aviationDivision;
            user.age = req.body.age || user.age;
            user.gender = req.body.gender || user.gender;

            const updatedUser = await user.save();
            res.json({
                _id: updatedUser.id,
                fullName: updatedUser.fullName,
                email: updatedUser.email,
                role: updatedUser.role,
                employeeId: updatedUser.employeeId,
                designation: updatedUser.designation,
                department: updatedUser.department,
                phone: updatedUser.phone,
                bloodGroup: updatedUser.bloodGroup,
                experience: updatedUser.experience,
                aviationDivision: updatedUser.aviationDivision,
                age: updatedUser.age,
                gender: updatedUser.gender
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            // Delete all assignments related to this user first
            await Assignment.deleteMany({ userId: req.params.id });
            
            await User.findByIdAndDelete(req.params.id);
            res.json({ message: 'Personnel removed successfully' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMe,
    updateProfile,
    getAllUsers,
    updateUser,
    deleteUser,
};
