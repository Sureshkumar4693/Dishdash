const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./src/models/User');
const Restaurant = require('./src/models/Restaurant');
const MenuItem = require('./src/models/MenuItem');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
};

// Seed data
const seedDatabase = async () => {
    try {
        console.log('🌱 Starting database seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Restaurant.deleteMany({});
        await MenuItem.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create Admin User
        const adminUser = await User.create({
            email: 'admin@dishdash.com',
            password: 'Admin@123',
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin',
            isEmailVerified: true,
            phone: '+919876543210'
        });
        console.log('✅ Admin user created:', adminUser.email);

        // Create Customer Users
        const customers = await User.create([
            {
                email: 'customer1@example.com',
                password: 'Password@123',
                firstName: 'John',
                lastName: 'Doe',
                role: 'customer',
                isEmailVerified: true,
                phone: '+919876543211',
                addresses: [{
                    type: 'home',
                    addressLine1: '123 Main Street',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    zipCode: '400001',
                    country: 'India',
                    isDefault: true,
                    coordinates: { lat: 19.0760, lng: 72.8777 }
                }]
            },
            {
                email: 'customer2@example.com',
                password: 'Password@123',
                firstName: 'Jane',
                lastName: 'Smith',
                role: 'customer',
                isEmailVerified: true,
                phone: '+919876543212'
            }
        ]);
        console.log(`✅ Created ${customers.length} customers`);

        // Create Restaurant Owner
        const restaurantOwner = await User.create({
            email: 'owner@goldspoon.com',
            password: 'Owner@123',
            firstName: 'Restaurant',
            lastName: 'Owner',
            role: 'restaurant',
            isEmailVerified: true,
            phone: '+919876543213'
        });
        console.log('✅ Restaurant owner created');

        // Create Restaurants
        const restaurants = await Restaurant.create([
            {
                ownerId: restaurantOwner._id,
                name: 'The Golden Spoon',
                description: 'Premium multi-cuisine restaurant offering the finest dining experience',
                cuisine: ['Indian', 'Italian', 'Continental'],
                phone: '+912212345678',
                email: 'contact@goldspoon.com',
                address: {
                    addressLine1: '456 Restaurant Lane',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    zipCode: '400002',
                    country: 'India',
                    coordinates: { lat: 19.0760, lng: 72.8777 }
                },
                logo: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
                images: [
                    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800'
                ],
                rating: 4.8,
                totalRatings: 250,
                isVerified: true,
                isActive: true,
                isOpen: true,
                openingHours: {
                    monday: { open: '09:00', close: '23:00', isClosed: false },
                    tuesday: { open: '09:00', close: '23:00', isClosed: false },
                    wednesday: { open: '09:00', close: '23:00', isClosed: false },
                    thursday: { open: '09:00', close: '23:00', isClosed: false },
                    friday: { open: '09:00', close: '23:00', isClosed: false },
                    saturday: { open: '09:00', close: '23:00', isClosed: false },
                    sunday: { open: '09:00', close: '23:00', isClosed: false }
                },
                deliveryRadius: 10,
                estimatedPrepTime: 30,
                minOrderAmount: 200,
                deliveryFee: 40,
                paymentMethods: ['card', 'cod', 'wallet', 'upi']
            },
            {
                ownerId: restaurantOwner._id,
                name: 'Spice Garden',
                description: 'Authentic Indian cuisine with traditional recipes',
                cuisine: ['Indian', 'North Indian', 'South Indian'],
                phone: '+912212345679',
                email: 'contact@spicegarden.com',
                address: {
                    addressLine1: '789 Spice Road',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    zipCode: '400003',
                    country: 'India',
                    coordinates: { lat: 19.0760, lng: 72.8777 }
                },
                logo: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400',
                images: [
                    'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800'
                ],
                rating: 4.7,
                totalRatings: 180,
                isVerified: true,
                isActive: true,
                isOpen: true,
                openingHours: {
                    monday: { open: '11:00', close: '22:00', isClosed: false },
                    tuesday: { open: '11:00', close: '22:00', isClosed: false },
                    wednesday: { open: '11:00', close: '22:00', isClosed: false },
                    thursday: { open: '11:00', close: '22:00', isClosed: false },
                    friday: { open: '11:00', close: '22:00', isClosed: false },
                    saturday: { open: '11:00', close: '23:00', isClosed: false },
                    sunday: { open: '11:00', close: '23:00', isClosed: false }
                },
                deliveryRadius: 8,
                estimatedPrepTime: 25,
                minOrderAmount: 150,
                deliveryFee: 30,
                paymentMethods: ['card', 'cod', 'upi']
            }
        ]);
        console.log(`✅ Created ${restaurants.length} restaurants`);

        // Create Menu Items for The Golden Spoon
        const goldSpoonItems = await MenuItem.create([
            {
                restaurantId: restaurants[0]._id,
                name: 'Margherita Pizza',
                description: 'Classic pizza with fresh mozzarella, tomatoes, and basil',
                category: 'Italian',
                price: 380,
                image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
                isVegetarian: true,
                isAvailable: true,
                ingredients: ['Pizza Dough', 'Mozzarella', 'Tomatoes', 'Basil', 'Olive Oil'],
                rating: 4.9,
                totalRatings: 120,
                orderCount: 580
            },
            {
                restaurantId: restaurants[0]._id,
                name: 'Butter Chicken',
                description: 'Creamy tomato curry with tender chicken pieces',
                category: 'Indian',
                price: 420,
                image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400',
                isVegetarian: false,
                isAvailable: true,
                ingredients: ['Chicken', 'Tomatoes', 'Cream', 'Butter', 'Spices'],
                rating: 4.8,
                totalRatings: 150,
                orderCount: 510
            },
            {
                restaurantId: restaurants[0]._id,
                name: 'Caesar Salad',
                description: 'Fresh romaine lettuce with Caesar dressing and croutons',
                category: 'Continental',
                price: 280,
                image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
                isVegetarian: false,
                isAvailable: true,
                ingredients: ['Romaine Lettuce', 'Caesar Dressing', 'Croutons', 'Parmesan'],
                rating: 4.6,
                totalRatings: 80,
                orderCount: 320
            },
            {
                restaurantId: restaurants[0]._id,
                name: 'Chocolate Lava Cake',
                description: 'Warm chocolate cake with molten center',
                category: 'Dessert',
                price: 220,
                image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400',
                isVegetarian: true,
                isAvailable: true,
                ingredients: ['Dark Chocolate', 'Butter', 'Eggs', 'Sugar', 'Flour'],
                rating: 4.9,
                totalRatings: 200,
                orderCount: 620
            }
        ]);

        // Create Menu Items for Spice Garden
        const spiceGardenItems = await MenuItem.create([
            {
                restaurantId: restaurants[1]._id,
                name: 'Paneer Tikka Masala',
                description: 'Cottage cheese in rich spiced gravy',
                category: 'Indian',
                price: 340,
                image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400',
                isVegetarian: true,
                isAvailable: true,
                ingredients: ['Paneer', 'Tomatoes', 'Cream', 'Spices', 'Onions'],
                rating: 4.7,
                totalRatings: 95,
                orderCount: 390
            },
            {
                restaurantId: restaurants[1]._id,
                name: 'Chicken Biryani',
                description: 'Aromatic basmati rice with tender chicken',
                category: 'Indian',
                price: 380,
                image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
                isVegetarian: false,
                isAvailable: true,
                ingredients: ['Basmati Rice', 'Chicken', 'Yogurt', 'Spices', 'Saffron'],
                rating: 4.8,
                totalRatings: 180,
                orderCount: 750
            },
            {
                restaurantId: restaurants[1]._id,
                name: 'Dal Makhani',
                description: 'Creamy black lentils slow-cooked to perfection',
                category: 'Indian',
                price: 260,
                image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400',
                isVegetarian: true,
                isVegan: false,
                isAvailable: true,
                ingredients: ['Black Lentils', 'Kidney Beans', 'Cream', 'Butter', 'Spices'],
                rating: 4.5,
                totalRatings: 65,
                orderCount: 280
            },
            {
                restaurantId: restaurants[1]._id,
                name: 'Masala Dosa',
                description: 'Crispy rice crepe with spiced potato filling',
                category: 'South Indian',
                price: 180,
                image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
                isVegetarian: true,
                isVegan: true,
                isAvailable: true,
                ingredients: ['Rice', 'Lentils', 'Potatoes', 'Spices', 'Curry Leaves'],
                rating: 4.6,
                totalRatings: 110,
                orderCount: 450
            }
        ]);

        console.log(`✅ Created ${goldSpoonItems.length + spiceGardenItems.length} menu items`);

        console.log('\n🎉 Database seeded successfully!');
        console.log('\n📊 Summary:');
        console.log(`   • Users: ${1 + customers.length + 1} (1 admin, ${customers.length} customers, 1 owner)`);
        console.log(`   • Restaurants: ${restaurants.length}`);
        console.log(`   • Menu Items: ${goldSpoonItems.length + spiceGardenItems.length}`);
        console.log('\n🔑 Login Credentials:');
        console.log('   Admin:');
        console.log('   - Email: admin@dishdash.com');
        console.log('   - Password: Admin@123');
        console.log('\n   Customer:');
        console.log('   - Email: customer1@example.com');
        console.log('   - Password: Password@123');
        console.log('\n   Restaurant Owner:');
        console.log('   - Email: owner@goldspoon.com');
        console.log('   - Password: Owner@123');

    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n✅ Database connection closed');
    }
};

// Run seeder
connectDB().then(seedDatabase);
