const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Assignment = require('./models/Assignment');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const importData = async () => {
    try {
        // 1. Clear existing data
        await User.deleteMany();
        await Assignment.deleteMany();

        console.log('Data Destroyed...');

        // 2. Create Users (Classmates)
        // TIP: Edit these names and emails for your demo!
        const salt = await bcrypt.genSalt(10);
        const defaultPassword = await bcrypt.hash('123456', salt); // Password is '123456'

        const users = await User.insertMany([
            {
                fullName: "Admin User",
                email: "admin@skyguard.com",
                password: defaultPassword,
                role: "admin",
                employeeId: "ADMIN-001",
                agency: "SkyGuard HQ",
                designation: "System Admin"
            },
            {
                fullName: "Dr. Smith",
                email: "doctor@skyguard.com",
                password: defaultPassword,
                role: "medical",
                employeeId: "MED-001",
                agency: "SkyGuard Medical",
                designation: "Chief Medical Officer"
            },
            // --- EDIT YOUR CLASSMATES BELOW ---
            {
                fullName: "Classmate One",
                email: "classmate1@gmail.com",
                password: defaultPassword,
                role: "pilot",
                employeeId: "AI-2024-001",
                agency: "Air India",
                designation: "Pilot",
                bloodGroup: "O+",
                phone: "+91 98765 43210",
                address: "Mumbai, India",
                aviationDivision: "Domestic"
            },
            {
                fullName: "Classmate Two",
                email: "classmate2@gmail.com",
                password: defaultPassword,
                role: "crew",
                employeeId: "IG-2024-002",
                agency: "IndiGo",
                designation: "Cabin Crew",
                bloodGroup: "A+",
                phone: "+91 98765 12345",
                address: "Delhi, India",
                aviationDivision: "International"
            }
        ]);

        console.log('Users Imported!');

        // 3. Create Assignments (Medical Tests) for them
        const pilotUser = users.find(u => u.role === 'pilot');
        const crewUser = users.find(u => u.role === 'crew');

        if (pilotUser && crewUser) {
            await Assignment.insertMany([
                {
                    userId: pilotUser._id,
                    testType: "Blood Test",
                    status: "pending",
                    testDate: new Date(),
                    assignedDate: new Date()
                },
                {
                    userId: crewUser._id,
                    testType: "Alcohol Screening",
                    status: "pending",
                    testDate: new Date(),
                    assignedDate: new Date(),
                    testNotes: "All clear."
                }
            ]);
            console.log('Assignments Imported!');
        }

        console.log('--- SEEDING COMPLETE ---');
        process.exit();

    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    // Run `node seed.js -d` to delete everything
    // destroyData(); 
} else {
    importData();
}
