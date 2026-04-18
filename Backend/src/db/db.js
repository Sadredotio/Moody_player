const mongoose = require("mongoose")

async function connectDB() {
    try {
        if (!process.env.MONGO_URL) {
            throw new Error("MONGO_URL is not defined in environment variables")
        }
        await mongoose.connect(process.env.MONGO_URL)
        console.log("Connected to Database")
    } catch (err) {
        console.error("Failed to Connection", err)
        process.exit(1)
    }
}

module.exports = connectDB