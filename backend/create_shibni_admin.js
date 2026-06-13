require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');

connectDB();

const createShibniAdmin = async () => {
    try {
        const email = 'shibnit@gmail.com';
        const password = '123456';

        // 1. Check if user exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            console.log(`User '${email}' already exists. Updating to Admin...`);
            // Update role to admin just in case
            userExists.role = 'admin';
            userExists.password = await bcrypt.hash(password, 10);
            await userExists.save();
            console.log("✅ User updated to ADMIN with password '123456'");
        } else {
            console.log(`Creating new Admin user '${email}'...`);
            const hashedPassword = await bcrypt.hash(password, 10);

            await User.create({
                fullName: "Shibni T",
                email: email,
                password: hashedPassword,
                role: "admin",
                employeeId: "ADMIN-SHIBNI",
                agency: "SkyGuard HQ",
                designation: "System Administrator",
                bloodGroup: "O+", // Default
                phone: "0000000000"
            });
            console.log("✅ Admin User Created Successfully!");
        }

        console.log("-----------------------------------");
        console.log("LOGIN CREDENTIALS:");
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);
        console.log(`Admin Secret: SKYGUARD-ADMIN-2024`);
        console.log("-----------------------------------");

        process.exit();
    } catch (error) {
        console.error("❌ Failed to create admin:", error);
        process.exit(1);
    }
};

createShibniAdmin();
