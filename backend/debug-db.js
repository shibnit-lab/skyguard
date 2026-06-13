const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Assignment = require('./models/Assignment');
const connectDB = require('./config/db');

dotenv.config();

const run = async () => {
    try {
        await connectDB();
        console.log("DB Connected");

        const count = await Assignment.countDocuments();
        console.log(`Assignment Count: ${count}`);

        if (count > 0) {
            const first = await Assignment.findOne().populate('userId');
            console.log("First Assignment:", JSON.stringify(first, null, 2));
        }

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};

run();
