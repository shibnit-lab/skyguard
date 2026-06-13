const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { fullName, email, password, role, employeeId, agency, bloodGroup } = req.body;

    try {
        if (!fullName || !email || !password || !employeeId || !agency) {
            return res.status(400).json({ message: 'Please add all required fields' });
        }

        // Check Admin Secret
        if (role === 'admin') {
            const ADMIN_SECRET = process.env.ADMIN_SECRET || 'SKYGUARD-ADMIN-2024';
            if (req.body.adminSecret !== ADMIN_SECRET) {
                return res.status(401).json({ message: 'Invalid Admin Secret Key' });
            }
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            fullName,
            email,
            password: hashedPassword,
            role: role || 'pilot',
            employeeId,
            agency,
            bloodGroup
        });

        if (user) {
            res.status(201).json({
                _id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                token: generateToken(user.id),
                employeeId: user.employeeId,
                agency: user.agency,
                designation: user.designation,
                bloodGroup: user.bloodGroup,
                phone: user.phone,
                address: user.address,
                aviationDivision: user.aviationDivision
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                token: generateToken(user.id),
                employeeId: user.employeeId,
                agency: user.agency,
                designation: user.designation,
                bloodGroup: user.bloodGroup,
                phone: user.phone,
                address: user.address,
                aviationDivision: user.aviationDivision
            });
        } else {
            res.status(400).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
};
