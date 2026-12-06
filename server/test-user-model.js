
import 'dotenv/config';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);
import mongoose from 'mongoose';
import User from './src/models/user.js';

async function testUserModel() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected successfully');

        const email = `test-${Date.now()}@travelnepal.com`;

        const user = await User.create({
            name: 'TravelNepal Test User',
            email,
            password: 'TestPassword123'
        });

        console.log('User created successfully');
        console.log('Role:', user.role);
        console.log('Status:', user.status);
        console.log('Password hash exists:', Boolean(user.password));
        console.log(
            'Password was hashed:',
            user.password !== 'TestPassword123'
        );

        const savedUser = await User.findById(user._id).select('+password');

        const passwordCorrect = await savedUser.comparePassword(
            'TestPassword123'
        );

        console.log('Password comparison:', passwordCorrect);

        // Remove the temporary test account
        await User.deleteOne({ _id: user._id });
        console.log('Temporary test user deleted');
    } catch (error) {
        console.error('Test failed:', error.message);
    } finally {
        await mongoose.disconnect();
    }
}

testUserModel();
