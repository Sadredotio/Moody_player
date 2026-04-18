const express = require("express")
const path = require("path")
const songRoutes = require("./routes/song.routes")
const adminRoutes = require("./routes/admin.routes")
const cors = require("cors")

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors())
app.use(express.static(path.join(__dirname, "../public")))

// API Routes
app.use('/api', songRoutes)
app.use('/admin', adminRoutes)

app.get("/", (req, res) => {
    res.json({ message: "Moody Player API is running" })
})

module.exports = app

