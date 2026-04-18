const express = require('express');
const multer = require('multer');
const uploadFile = require('../service/storage.service');
const spotifyService = require('../service/spotify.service');
const router = express.Router();
const songModel = require("../models/song.model")


const upload = multer({storage:multer.memoryStorage()});


// Upload custom song
router.post('/songs',upload.single("audio"),async (req,res)=>{
    try {
        console.log(req.body);
        console.log(req.file)
        const fileData  = await uploadFile(req.file);

        const song = await songModel.create({
            title:req.body.title,
            artist:req.body.artist,
            audio:fileData.url,
            mood:req.body.mood
        })
        
        res.status(201).json({
            message: 'Song created successfully',
            song: song
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error creating song',
            error: error.message
        });
    }
})

// Get songs by mood (from local DB)
router.get('/songs',async(req,res)=>{
    try {
        const {mood} = req.query;

        const songs = await songModel.find({
            mood: mood
        })

        res.status(200).json({
            message:"Songs fetched successfully",
            songs
        })
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching songs',
            error: error.message
        });
    }
})

// Get Hindi songs by mood from Spotify (NEW)
router.get('/hindi-songs', async (req, res) => {
    try {
        const { mood } = req.query;
        
        if (!mood) {
            return res.status(400).json({
                message: 'Mood parameter is required',
                error: 'mood query parameter missing'
            });
        }

        const songs = await spotifyService.getHindiSongsByMood(mood);
        
        res.status(200).json({
            message: "Hindi songs fetched successfully",
            mood: mood,
            songs: songs,
            source: 'spotify'
        });
    } catch (error) {
        console.error('Error in /hindi-songs route:', error);
        res.status(500).json({
            message: 'Error fetching Hindi songs',
            error: error.message
        });
    }
});

// Get full Hindi songs with better metadata
router.get('/hindi-songs-full', async (req, res) => {
    try {
        const { mood } = req.query;
        
        if (!mood) {
            return res.status(400).json({
                message: 'Mood parameter is required',
                error: 'mood query parameter missing'
            });
        }

        const songs = await spotifyService.getFullHindiSongs(mood);
        
        res.status(200).json({
            message: "Full Hindi songs fetched successfully",
            mood: mood,
            songs: songs,
            source: 'spotify'
        });
    } catch (error) {
        console.error('Error in /hindi-songs-full route:', error);
        res.status(500).json({
            message: 'Error fetching full Hindi songs',
            error: error.message
        });
    }
});

module.exports = router;