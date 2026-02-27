require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Property = require('../models/Property');
const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Deal = require('../models/Deal');
const Viewing = require('../models/Viewing');
const Expense = require('../models/Expense');
const Counter = require('../models/Counter');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}),
    Property.deleteMany({}),
    Client.deleteMany({}),
    Lead.deleteMany({}),
    Deal.deleteMany({}),
    Viewing.deleteMany({}),
    Expense.deleteMany({}),
    Counter.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Users
  const users = await User.create([
    { name: 'Admin User', email: 'admin@realestate.ae', password: 'Admin@123', role: 'admin' },
    { name: 'Sarah Agent', email: 'agent@realestate.ae', password: 'Agent@123', role: 'agent' },
    { name: 'Accounts Team', email: 'accounts@realestate.ae', password: 'Account@123', role: 'accountant' },
    { name: 'Mohammed Al Ali', email: 'mohammed@realestate.ae', password: 'Agent@123', role: 'agent' },
    { name: 'Priya Sharma', email: 'priya@realestate.ae', password: 'Agent@123', role: 'agent' },
  ]);
  const [admin, sarah, , mohammed, priya] = users;
  console.log('Users created');

  // Properties
  const properties = await Property.create([
    {
      title: 'Luxury 3BR Apartment - Downtown Dubai',
      description: 'Stunning Burj Khalifa view apartment with premium finishes and world-class amenities.',
      propertyType: 'apartment', purpose: 'sale', status: 'available',
      emirate: 'Dubai', community: 'Downtown Dubai', address: 'The Address Residences',
      price: 4500000, bedrooms: 3, bathrooms: 3, areaSqft: 1850,
      floor: 25, furnishing: 'furnished',
      amenities: ['Pool', 'Gym', 'Concierge', 'Parking', 'Balcony'],
      developer: 'Emaar', reraNo: 'RE-DXB-2024-001',
      owner: { name: 'Khalid Al Maktoum', phone: '+971501234567', email: 'khalid@example.com' },
      listingAgent: sarah._id, createdBy: admin._id,
    },
    {
      title: 'Spacious Villa - Palm Jumeirah',
      description: 'Beachfront villa with private pool, direct beach access and panoramic sea views.',
      propertyType: 'villa', purpose: 'sale', status: 'available',
      emirate: 'Dubai', community: 'Palm Jumeirah', address: 'Frond N',
      price: 18000000, bedrooms: 5, bathrooms: 6, areaSqft: 6200,
      furnishing: 'semi-furnished',
      amenities: ['Private Pool', 'Beach Access', 'Maid Room', 'Garage', 'Garden'],
      developer: 'Nakheel', reraNo: 'RE-DXB-2024-002',
      owner: { name: 'Ahmad Farooq', phone: '+971507654321' },
      listingAgent: mohammed._id, createdBy: admin._id,
    },
    {
      title: '2BR Apartment - JBR',
      description: 'Modern apartment with sea view, steps from the beach and The Walk.',
      propertyType: 'apartment', purpose: 'rent', status: 'available',
      emirate: 'Dubai', community: 'Jumeirah Beach Residence', address: 'Al Fattan Marine Towers',
      rentPrice: 180000, bedrooms: 2, bathrooms: 2, areaSqft: 1200,
      floor: 10, furnishing: 'furnished',
      amenities: ['Pool', 'Gym', 'Sea View', 'Parking'],
      reraNo: 'RE-DXB-2024-003',
      owner: { name: 'Fatima Al Zaabi', phone: '+971509876543' },
      listingAgent: sarah._id, createdBy: admin._id,
    },
    {
      title: 'Office Space - DIFC',
      description: 'Grade A office space in the heart of Dubai International Financial Centre.',
      propertyType: 'office', purpose: 'rent', status: 'available',
      emirate: 'Dubai', community: 'DIFC', address: 'Gate District',
      rentPrice: 350000, areaSqft: 2500,
      furnishing: 'unfurnished',
      amenities: ['24/7 Security', 'Parking', 'Reception', 'Server Room'],
      reraNo: 'RE-DXB-2024-004',
      owner: { name: 'DIFC Authority', phone: '+97142624222' },
      listingAgent: priya._id, createdBy: admin._id,
    },
    {
      title: '1BR Studio - Marina',
      description: 'Cozy studio with marina views, fully furnished and ready to move in.',
      propertyType: 'apartment', purpose: 'both', status: 'reserved',
      emirate: 'Dubai', community: 'Dubai Marina', address: 'Princess Tower',
      price: 1200000, rentPrice: 75000, bedrooms: 1, bathrooms: 1, areaSqft: 650,
      floor: 32, furnishing: 'furnished',
      amenities: ['Pool', 'Gym', 'Marina View', 'Metro Access'],
      reraNo: 'RE-DXB-2024-005',
      owner: { name: 'Ravi Kumar', phone: '+971504567890' },
      listingAgent: sarah._id, createdBy: admin._id,
    },
    {
      title: '4BR Townhouse - Arabian Ranches',
      description: 'Family townhouse in gated community with park views and excellent school access.',
      propertyType: 'townhouse', purpose: 'sale', status: 'available',
      emirate: 'Dubai', community: 'Arabian Ranches', address: 'Palmera 2',
      price: 3800000, bedrooms: 4, bathrooms: 4, areaSqft: 3100,
      furnishing: 'unfurnished',
      amenities: ['Community Pool', 'Park', 'School Nearby', 'Garden', 'Garage'],
      developer: 'Emaar', reraNo: 'RE-DXB-2024-006',
      owner: { name: 'James Mitchell', phone: '+971506789012' },
      listingAgent: mohammed._id, createdBy: admin._id,
    },
    {
      title: '2BR Apartment - Saadiyat Island',
      description: 'Elegant apartment near Louvre Abu Dhabi with cultural district views.',
      propertyType: 'apartment', purpose: 'sale', status: 'available',
      emirate: 'Abu Dhabi', community: 'Saadiyat Island', address: 'Mamsha Al Saadiyat',
      price: 2800000, bedrooms: 2, bathrooms: 2, areaSqft: 1400,
      floor: 8, furnishing: 'semi-furnished',
      amenities: ['Pool', 'Gym', 'Beach Access', 'Balcony'],
      developer: 'TDIC', reraNo: 'RE-AUH-2024-001',
      owner: { name: 'Aisha Al Mansouri', phone: '+971502345678' },
      listingAgent: priya._id, createdBy: admin._id,
    },
    {
      title: '3BR Villa - Al Rahmaniya',
      description: 'Spacious family villa in a quiet residential community in Sharjah.',
      propertyType: 'villa', purpose: 'rent', status: 'available',
      emirate: 'Sharjah', community: 'Al Rahmaniya',
      rentPrice: 90000, bedrooms: 3, bathrooms: 3, areaSqft: 2800,
      furnishing: 'unfurnished',
      amenities: ['Garden', 'Garage', 'Maid Room'],
      owner: { name: 'Hassan Al Qasimi', phone: '+971551234567' },
      listingAgent: sarah._id, createdBy: admin._id,
    },
    {
      title: 'Land Plot - Dubai South',
      description: 'Prime residential land plot near Al Maktoum International Airport.',
      propertyType: 'land', purpose: 'sale', status: 'available',
      emirate: 'Dubai', community: 'Dubai South',
      price: 2200000, areaSqft: 5000,
      reraNo: 'RE-DXB-2024-007',
      owner: { name: 'Dubai South Authority', phone: '+97148112121' },
      listingAgent: mohammed._id, createdBy: admin._id,
    },
    {
      title: 'Retail Shop - Mall of Emirates Area',
      description: 'High-footfall retail unit near Mall of Emirates, ideal for F&B or retail.',
      propertyType: 'retail', purpose: 'rent', status: 'sold',
      emirate: 'Dubai', community: 'Al Barsha', address: 'Sheikh Zayed Road',
      rentPrice: 420000, areaSqft: 800,
      furnishing: 'unfurnished',
      amenities: ['High Footfall', 'Parking', 'Signage'],
      listingAgent: priya._id, createdBy: admin._id,
    },
  ]);
  console.log('Properties created');

  // Clients
  const clients = await Client.create([
    {
      name: 'John Smith', email: 'john.smith@email.com', phone: '+971501112233',
      nationality: 'British', clientType: 'buyer',
      budgetMin: 3000000, budgetMax: 6000000,
      preferredType: 'apartment', preferredEmirate: 'Dubai',
      assignedAgent: sarah._id, source: 'propertyfinder',
      notes: 'Looking for investment property. Prefers Downtown or Marina.',
      createdBy: admin._id,
    },
    {
      name: 'Fatima Al Rashidi', email: 'fatima.r@email.com', phone: '+971554443322',
      nationality: 'Emirati', clientType: 'landlord',
      preferredEmirate: 'Dubai',
      assignedAgent: mohammed._id, source: 'referral',
      notes: 'Has multiple properties. Looking to rent out 2BR in JBR.',
      createdBy: admin._id,
    },
    {
      name: 'Raj Patel', email: 'raj.patel@email.com', phone: '+971509998877',
      nationality: 'Indian', clientType: 'tenant',
      budgetMin: 60000, budgetMax: 120000,
      preferredType: 'apartment', preferredEmirate: 'Dubai',
      assignedAgent: sarah._id, source: 'bayut',
      notes: 'Family of 4. Needs 2-3BR near schools.',
      createdBy: admin._id,
    },
    {
      name: 'Chen Wei', email: 'chen.wei@email.com', phone: '+971502223344',
      nationality: 'Chinese', clientType: 'investor',
      budgetMin: 5000000, budgetMax: 20000000,
      preferredEmirate: 'Dubai',
      assignedAgent: priya._id, source: 'website',
      notes: 'HNW investor. Interested in multiple units or commercial.',
      createdBy: admin._id,
    },
    {
      name: 'Sarah Al Hamdan', email: 'sarah.h@email.com', phone: '+971507778899',
      nationality: 'Saudi', clientType: 'buyer',
      budgetMin: 2000000, budgetMax: 4000000,
      preferredType: 'apartment', preferredEmirate: 'Dubai',
      assignedAgent: mohammed._id, source: 'referral',
      notes: 'First-time buyer. Prefers ready properties.',
      createdBy: admin._id,
    },
    {
      name: 'Mark Johnson', email: 'mark.j@email.com', phone: '+971506665544',
      nationality: 'American', clientType: 'tenant',
      budgetMin: 150000, budgetMax: 250000,
      preferredType: 'villa', preferredEmirate: 'Dubai',
      assignedAgent: sarah._id, source: 'phone',
      notes: 'Relocating for work. Family with children. Needs villa.',
      createdBy: admin._id,
    },
    {
      name: 'Layla Al Zaidi', email: 'layla.z@email.com', phone: '+971503334455',
      nationality: 'Jordanian', clientType: 'buyer',
      budgetMin: 1000000, budgetMax: 1500000,
      preferredType: 'apartment', preferredEmirate: 'Abu Dhabi',
      assignedAgent: priya._id, source: 'dubizzle',
      createdBy: admin._id,
    },
    {
      name: 'Robert Clarke', email: 'robert.c@email.com', phone: '+971508887766',
      nationality: 'Australian', clientType: 'investor',
      budgetMin: 800000, budgetMax: 2000000,
      preferredType: 'apartment', preferredEmirate: 'Dubai',
      assignedAgent: mohammed._id, source: 'walk-in',
      notes: 'Interested in off-plan or under-construction.',
      createdBy: admin._id,
    },
  ]);
  console.log('Clients created');

  // Leads
  const leads = await Lead.create([
    {
      client: clients[0]._id, property: properties[0]._id,
      source: 'propertyfinder', status: 'viewing',
      notes: 'Very interested. Wants to view on weekend.',
      assignedAgent: sarah._id, followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      client: clients[2]._id, property: properties[2]._id,
      source: 'bayut', status: 'contacted',
      notes: 'Called back. Interested in 2BR near schools.',
      assignedAgent: sarah._id, followUpDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      client: clients[3]._id, property: properties[1]._id,
      source: 'website', status: 'negotiation',
      notes: 'HNW client. Viewing done. Negotiating price.',
      assignedAgent: priya._id,
      createdBy: admin._id,
    },
    {
      client: clients[4]._id, property: properties[5]._id,
      source: 'referral', status: 'qualified',
      notes: 'Pre-approved mortgage. Ready to move fast.',
      assignedAgent: mohammed._id, followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
    {
      client: clients[5]._id, property: properties[7]._id,
      source: 'phone', status: 'new',
      notes: 'Called about villa rental in Sharjah.',
      assignedAgent: sarah._id,
      createdBy: admin._id,
    },
    {
      client: clients[6]._id, property: properties[6]._id,
      source: 'dubizzle', status: 'closed',
      notes: 'Deal completed successfully.',
      assignedAgent: priya._id,
      createdBy: admin._id,
    },
    {
      client: clients[7]._id,
      source: 'walk-in', status: 'contacted',
      notes: 'Looking for off-plan in emerging areas.',
      assignedAgent: mohammed._id, followUpDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      createdBy: admin._id,
    },
  ]);
  console.log('Leads created');

  // Deals
  const pastDate = (daysAgo) => new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

  await Deal.create([
    {
      dealType: 'sale', property: properties[9]._id, client: clients[0]._id,
      agent: sarah._id, status: 'completed',
      listingPrice: 4500000, agreedPrice: 4350000,
      commissionRate: 2, paymentMethod: 'mortgage',
      dealDate: pastDate(45), handoverDate: pastDate(30),
      notes: 'Smooth transaction. Client very happy.',
      createdBy: admin._id,
    },
    {
      dealType: 'rent', property: properties[2]._id, client: clients[2]._id,
      agent: sarah._id, status: 'completed',
      listingPrice: 180000, agreedPrice: 165000,
      commissionRate: 5, paymentMethod: 'cheque',
      dealDate: pastDate(20), handoverDate: pastDate(15),
      createdBy: admin._id,
    },
    {
      dealType: 'sale', property: properties[6]._id, client: clients[6]._id,
      agent: priya._id, status: 'completed',
      listingPrice: 2800000, agreedPrice: 2700000,
      commissionRate: 2, paymentMethod: 'cash',
      dealDate: pastDate(10), handoverDate: pastDate(5),
      createdBy: admin._id,
    },
    {
      dealType: 'sale', property: properties[1]._id, client: clients[3]._id,
      agent: priya._id, status: 'pending-docs',
      listingPrice: 18000000, agreedPrice: 17500000,
      commissionRate: 1.5, paymentMethod: 'cash',
      dealDate: pastDate(5),
      notes: 'NOC pending. Expected to close within 2 weeks.',
      createdBy: admin._id,
    },
    {
      dealType: 'sale', property: properties[5]._id, client: clients[4]._id,
      agent: mohammed._id, status: 'in-progress',
      listingPrice: 3800000, agreedPrice: 3650000,
      commissionRate: 2, paymentMethod: 'mortgage',
      dealDate: pastDate(3),
      createdBy: admin._id,
    },
  ]);
  console.log('Deals created');

  // Viewings
  await Viewing.create([
    {
      property: properties[0]._id, client: clients[0]._id, agent: sarah._id,
      scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: 'scheduled', createdBy: admin._id,
    },
    {
      property: properties[5]._id, client: clients[4]._id, agent: mohammed._id,
      scheduledAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      status: 'scheduled', createdBy: admin._id,
    },
    {
      property: properties[3]._id, client: clients[3]._id, agent: priya._id,
      scheduledAt: pastDate(3),
      status: 'completed', feedback: 'Client loved the space. Moving to negotiation.',
      createdBy: admin._id,
    },
    {
      property: properties[2]._id, client: clients[2]._id, agent: sarah._id,
      scheduledAt: pastDate(7),
      status: 'completed', feedback: 'Good fit. Submitted offer.',
      createdBy: admin._id,
    },
    {
      property: properties[4]._id, client: clients[1]._id, agent: mohammed._id,
      scheduledAt: pastDate(1),
      status: 'no-show', feedback: 'Client did not show up. Will reschedule.',
      createdBy: admin._id,
    },
  ]);
  console.log('Viewings created');

  // Expenses
  await Expense.create([
    {
      category: 'marketing', amount: 15000,
      description: 'PropertyFinder premium listing package - Q1',
      vendor: 'PropertyFinder', date: pastDate(30),
      createdBy: admin._id,
    },
    {
      category: 'office', amount: 8500,
      description: 'Office rent and utilities - February',
      vendor: 'Landlord', date: pastDate(20),
      createdBy: admin._id,
    },
    {
      category: 'marketing', amount: 5000,
      description: 'Social media advertising - Instagram and Google',
      vendor: 'Digital Agency', date: pastDate(15),
      createdBy: admin._id,
    },
    {
      category: 'maintenance', amount: 3200,
      description: 'A/C servicing for listing at JBR',
      vendor: 'Cool Tech HVAC', date: pastDate(10),
      property: properties[2]._id,
      createdBy: admin._id,
    },
    {
      category: 'staff', amount: 25000,
      description: 'Staff visa renewal and medical insurance',
      vendor: 'Government Services', date: pastDate(5),
      createdBy: admin._id,
    },
  ]);
  console.log('Expenses created');

  console.log('\n✅ Seed complete!');
  console.log('Demo credentials:');
  console.log('  admin@realestate.ae    / Admin@123');
  console.log('  agent@realestate.ae    / Agent@123');
  console.log('  accounts@realestate.ae / Account@123');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
