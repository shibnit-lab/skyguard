
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

connectDB();

const checkAdmin = async () => {
    try {
        const admin = await User.findOne({ email: 'admin@skyguard.com' });
        if (admin) {
            console.log('Admin Found:', admin.email);
            console.log('Role:', admin.role);
            console.log('Password Hash:', admin.password ? 'Exists' : 'Missing');
        } else {
            console.log('Admin NOT Found!');
        }
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkAdmin();
