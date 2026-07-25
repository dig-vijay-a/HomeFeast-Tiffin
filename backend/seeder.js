const mongoose = require('mongoose');
const dotenv = require('dotenv');

const User = require('./models/User');
const CookProfile = require('./models/CookProfile');
const DriverProfile = require('./models/DriverProfile');
const MenuItem = require('./models/MenuItem');
const Order = require('./models/Order');
const Review = require('./models/Review');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/homefeast');

const importData = async () => {
  try {
    // Clear all existing data
    await Order.deleteMany();
    await Review.deleteMany();
    await MenuItem.deleteMany();
    await DriverProfile.deleteMany();
    await CookProfile.deleteMany();
    await User.deleteMany();

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@homefeast.com',
      password: '123456',
      role: 'Admin',
    });

    // Create Customers
    const customer = await User.create({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: '123456',
      role: 'Customer',
    });

    const customer2 = await User.create({
      name: 'John Smith',
      email: 'john@example.com',
      password: '123456',
      role: 'Customer',
    });

    const customer3 = await User.create({
      name: 'Emily Davis',
      email: 'emily@example.com',
      password: '123456',
      role: 'Customer',
    });

    // Create Cooks
    const cook1User = await User.create({
      name: 'Anita Sharma',
      email: 'anita@example.com',
      password: '123456',
      role: 'Cook',
    });

    const cook2User = await User.create({
      name: 'Raj Patel',
      email: 'raj@example.com',
      password: '123456',
      role: 'Cook',
    });

    const cook3User = await User.create({
      name: 'Maria Garcia',
      email: 'maria@example.com',
      password: '123456',
      role: 'Cook',
    });

    // Create Drivers (Delivery Agents)
    const driver1User = await User.create({
      name: 'Tom Hardy',
      email: 'tom.driver@example.com',
      password: '123456',
      role: 'Driver'
    });

    const driver2User = await User.create({
      name: 'Sarah Connor',
      email: 'sarah.driver@example.com',
      password: '123456',
      role: 'Driver'
    });

    // Create Cook Profiles
    const cook1 = await CookProfile.create({
      user: cook1User._id,
      business_name: 'Anita\'s Authentic Kitchen',
      description: 'Delicious homemade North Indian meals cooked with love and hygienic ingredients.',
      service_areas: ['Downtown', 'Westside'],
      delivery_timings: 'Lunch (12PM - 2PM) & Dinner (7PM - 9PM)',
      is_approved: true
    });

    const cook2 = await CookProfile.create({
      user: cook2User._id,
      business_name: 'Raj\'s Gujju Thali',
      description: 'Authentic Gujarati Thali and snacks delivered hot to your door.',
      service_areas: ['Eastside', 'South Park'],
      delivery_timings: 'Lunch (11AM - 2PM)',
      is_approved: true
    });

    const cook3 = await CookProfile.create({
      user: cook3User._id,
      business_name: 'Maria\'s Healthy Bites',
      description: 'Keto-friendly and low-calorie meals for fitness enthusiasts.',
      service_areas: ['Downtown', 'University Area'],
      delivery_timings: 'All day (8AM - 8PM)',
      is_approved: false // Pending cook
    });

    // Create Driver Profiles
    await DriverProfile.create({
      user: driver1User._id,
      vehicle_type: 'Scooter',
      service_areas: ['Downtown', 'Westside'],
      is_active: true
    });

    await DriverProfile.create({
      user: driver2User._id,
      vehicle_type: 'Car',
      service_areas: ['Eastside', 'South Park', 'Downtown'],
      is_active: true
    });

    // Create Menu Items
    await MenuItem.create([
      { cook: cook1._id, dish_name: 'Paneer Butter Masala Combo', meal_type: 'Veg', cuisine: 'North Indian', price: 12 },
      { cook: cook1._id, dish_name: 'Chicken Curry & Rice', meal_type: 'Non-Veg', cuisine: 'North Indian', price: 15 },
      { cook: cook1._id, dish_name: 'Aloo Paratha (2 pcs)', meal_type: 'Veg', cuisine: 'North Indian', price: 8 },
      { cook: cook2._id, dish_name: 'Special Gujarati Thali', meal_type: 'Veg', cuisine: 'Gujarati', price: 14 },
      { cook: cook2._id, dish_name: 'Dhokla & Khandvi Platter', meal_type: 'Veg', cuisine: 'Gujarati', price: 10 },
    ]);

    // Create Orders
    const order1 = await Order.create({
      customer: customer._id,
      cook: cook1._id,
      plan_type: 'Weekly',
      status: 'Delivered', // History
      total_price: 90,
      driver: driver1User._id
    });

    const order2 = await Order.create({
      customer: customer2._id,
      cook: cook2._id,
      plan_type: 'Monthly',
      status: 'Pending',
      total_price: 350
    });

    const order3 = await Order.create({
      customer: customer3._id,
      cook: cook1._id,
      plan_type: 'One-time',
      status: 'Ready for Pickup',
      total_price: 27
    });

    const order4 = await Order.create({
      customer: customer._id,
      cook: cook2._id,
      plan_type: 'One-time',
      status: 'Out for Delivery',
      total_price: 24,
      driver: driver2User._id
    });

    // Create Reviews
    await Review.create([
      { order: order1._id, customer: customer._id, cook: cook1._id, rating: 5, comment: 'Absolutely amazing food! Tastes exactly like home.' },
      { order: order4._id, customer: customer._id, cook: cook2._id, rating: 4, comment: 'Very good authentic taste.' }
    ]);

    console.log('Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error('Error importing data:', error);
    process.exit(1);
  }
};

importData();
