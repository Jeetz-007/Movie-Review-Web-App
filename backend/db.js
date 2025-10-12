// Import Dependencies
require('dotenv').config(); // load environment variables
const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const app = express();


// Middleware
app.use(cors()); // Allow frontend (browser) requests
app.use(express.json()); // Parse JSON data from requests


// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('Error connecting to MongoDB:', err));


// Schema and Model
const reviewSchema = new mongoose.Schema({
    movieId: String,        // To link each review to a specific movie
    username: String,       // Name of the reviewer
    movieTitle: String,     // Movie title
    text: String,           // Review text
    createdAt: {            // Timestamp for each review
        type: Date,
        default: Date.now
    }
});

const Review = mongoose.model('Review', reviewSchema);



// Routes
app.post('/api/reviews', async (req, res) => {
    try {
        const { movieId, username, movieTitle, text } = req.body;

        // Validate input
        if (!movieId || !username || !movieTitle || !text) {
            return res.status(400).json({ error: "All fields are required" });
        }

        // Create and save review
        const newReview = new Review({ movieId, username, movieTitle, text });
        const savedReview = await newReview.save();

        res.status(201).json(savedReview);
    } catch (err) {
        console.error("Error saving review:", err);
        res.status(500).json({ error: "Server error while saving review" });
    }
});


// Fetching Reviews
app.get('/api/reviews/:movieId', async (req, res) => {
    try {
        const { movieId } = req.params;
        const reviews = await Review.find({ movieId }).sort({ createdAt: -1 }); // latest first
        res.json(reviews);
    } catch (err) {
        console.error("Error fetching reviews:", err);
        res.status(500).json({ error: "Server error while fetching reviews" });
    }
});


// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
