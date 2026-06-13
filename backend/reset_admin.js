
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');

connectDB();

const resetAdmin = async () => {
    try {
        const email = 'admin@skyguard.com';
        const password = '123456';

        // 1. Generate Hash
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 2. Update User
        // filter, update, options
        const updatedUser = await User.findOneAndUpdate(
            { email: email },
            { $set: { password: hashedPassword } },
            { new: true }
        );

        if (updatedUser) {
            console.log(`PASS: Admin '${email}' password reset to '${password}'`);
            console.log(`New Hash: ${hashedPassword.substring(0, 20)}...`);
        } else {
            console.log(`FAIL: User '${email}' not found.`);
        }
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

resetAdmin();
