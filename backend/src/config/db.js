const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // We use an environment variable so we don't hardcode production passwords
        const conn = await mongoose.connect(process.env.MONGO_URI);
        
        console.log(`📦 MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        
        // ENGINEERING BEST PRACTICE:
        // If the database cannot connect on startup, the application is useless.
        // We forcefully kill the Node process. A process manager like Docker or PM2 
        // will see the crash and attempt to restart it.
        process.exit(1); 
    }
};

module.exports = connectDB;