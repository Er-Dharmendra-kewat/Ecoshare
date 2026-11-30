import bcryptjs from 'bcryptjs';
import config from './config/env.js';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Admin from './models/Admin.js';
import Donor from './models/Donor.js';
import NGO from './models/NGO.js';

const DEMO_PASSWORD = 'Password@123';

export const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB for seeding...');
    await connectDB();
    console.log('✅ Connected to MongoDB for seeding');

    const password_hash = await bcryptjs.hash(DEMO_PASSWORD, 10);

    // 1. Seed Admin
    const adminEmail = 'admin@ecoshare.org';
    let admin = await Admin.findOne({ email: adminEmail });
    if (!admin) {
      admin = await Admin.create({
        name: 'EcoShare Super Admin',
        email: adminEmail,
        password_hash,
        role: 'Super Admin',
      });
      console.log(` Created Admin: ${admin.email} (Role: ${admin.role})`);
    } else {
      admin.password_hash = password_hash;
      await admin.save();
      console.log(` Updated existing Admin: ${admin.email}`);
    }

    // 2. Seed Donor
    const donorEmail = 'donor@ecoshare.org';
    let donor = await Donor.findOne({ email: donorEmail });
    if (!donor) {
      donor = await Donor.create({
        name: 'Jane Food Donor',
        email: donorEmail,
        phone: '+91 98765 43210',
        address: 'Sector 17, Chandigarh, India',
        profile_image: '',
        password_hash,
      });
      console.log(` Created Donor: ${donor.email}`);
    } else {
      donor.password_hash = password_hash;
      await donor.save();
      console.log(` Updated existing Donor: ${donor.email}`);
    }

    // 3. Seed Verified NGO
    const verifiedNgoEmail = 'verified.ngo@ecoshare.org';
    let verifiedNgo = await NGO.findOne({ email: verifiedNgoEmail });
    if (!verifiedNgo) {
      verifiedNgo = await NGO.create({
        name: 'Feeding India NGO',
        email: verifiedNgoEmail,
        phone_number: '+91 98765 11111',
        address: 'Sector 35, Chandigarh, India',
        latitude: 30.7246,
        longitude: 76.7645,
        certification_doc: '/uploads/cert-feeding-india.pdf',
        verification_status: 'verified',
        password_hash,
      });
      console.log(` Created Verified NGO: ${verifiedNgo.email} (Status: verified)`);
    } else {
      verifiedNgo.verification_status = 'verified';
      verifiedNgo.password_hash = password_hash;
      await verifiedNgo.save();
      console.log(` Updated Verified NGO: ${verifiedNgo.email}`);
    }

    // 4. Seed Pending NGO
    const pendingNgoEmail = 'pending.ngo@ecoshare.org';
    let pendingNgo = await NGO.findOne({ email: pendingNgoEmail });
    if (!pendingNgo) {
      pendingNgo = await NGO.create({
        name: 'Chandigarh Food Rescue NGO',
        email: pendingNgoEmail,
        phone_number: '+91 98765 22222',
        address: 'Sector 22, Chandigarh, India',
        latitude: 30.7398,
        longitude: 76.7725,
        certification_doc: '/uploads/cert-chandigarh-rescue.pdf',
        verification_status: 'pending',
        password_hash,
      });
      console.log(` Created Pending NGO: ${pendingNgo.email} (Status: pending)`);
    } else {
      pendingNgo.verification_status = 'pending';
      pendingNgo.password_hash = password_hash;
      await pendingNgo.save();
      console.log(` Updated Pending NGO: ${pendingNgo.email}`);
    }

    console.log('\n Seeding complete! Demo credentials:');
    console.log(` Password for all accounts: ${DEMO_PASSWORD}`);
    console.log(` - Admin:        ${adminEmail}`);
    console.log(` - Donor:        ${donorEmail}`);
    console.log(` - Verified NGO: ${verifiedNgoEmail}`);
    console.log(` - Pending NGO:  ${pendingNgoEmail}\n`);

    if (process.env.NODE_ENV !== 'test') {
      await mongoose.disconnect();
      console.log('MongoDB disconnected.');
    }
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
  }
};

if (process.argv[1]?.endsWith('seed.js')) {
  seedDatabase();
}

export default seedDatabase;
