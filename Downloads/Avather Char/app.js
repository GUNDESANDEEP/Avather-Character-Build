const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static('public'));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nexus-personas';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Error:', err));

// Schema for Personas
const personaSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    prompt: {
        type: String,
        required: true,
    },
    avatar: {
        type: String,
        required: true, // Base64 or file path
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Persona = mongoose.model('Persona', personaSchema);

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'public/uploads';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '_' + file.originalname);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp', 'image/svg+xml', 'application/octet-stream', 'application/svg+xml'];
        const allowedExtensions = ['.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp'];
        const fileExt = require('path').extname(file.originalname).toLowerCase();
        
        if (allowedMimes.includes(file.mimetype) || allowedExtensions.includes(fileExt)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only images allowed.'));
        }
    },
});

// Routes

// Image generation endpoint
app.post('/api/generate-image', async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({
                success: false,
                message: 'Prompt is required',
            });
        }

        // Generate a better hash from the prompt
        let hash = 0;
        for (let i = 0; i < prompt.length; i++) {
            const char = prompt.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & 0xffffffff;
        }

        // Create pseudo-random number generator based on hash
        const seededRandom = (seed, index) => {
            const x = Math.sin(seed + index * 12.9898) * 43758.5453;
            return x - Math.floor(x);
        };

        // Generate diverse colors based on different parts of the hash
        const seed1 = Math.abs(hash);
        const seed2 = Math.abs(hash * 73);
        const seed3 = Math.abs(hash * 47);
        
        const bgHue = (seed1 % 360);
        const accentHue1 = ((seed1 + 120) % 360);
        const accentHue2 = ((seed1 + 240) % 360);
        
        const bgColor = `hsl(${bgHue}, ${60 + (seed2 % 30)}%, ${50 + (seed3 % 30)}%)`;
        const accentColor1 = `hsl(${accentHue1}, ${70 + (seed2 % 20)}%, ${50 + (seed3 % 20)}%)`;
        const accentColor2 = `hsl(${accentHue2}, ${70 + (seed2 % 20)}%, ${50 + (seed3 % 20)}%)`;

        // Generate variety in shapes using different random values
        const shapeType = seed1 % 3;
        const complexity = seed2 % 5;
        
        let shapes = '';
        
        if (shapeType === 0) {
            // Circular design
            shapes = `
                <circle cx="256" cy="180" r="${80 + (seed1 % 40)}" fill="${accentColor2}" opacity="0.8"/>
                <circle cx="180" cy="280" r="${60 + (seed2 % 30)}" fill="${accentColor1}" opacity="0.6"/>
                <circle cx="330" cy="300" r="${70 + (seed3 % 30)}" fill="${accentColor2}" opacity="0.7"/>
            `;
        } else if (shapeType === 1) {
            // Polygon design
            shapes = `
                <polygon points="256,100 320,220 200,220" fill="${accentColor1}" opacity="0.7"/>
                <polygon points="100,300 200,350 150,450" fill="${accentColor2}" opacity="0.6"/>
                <polygon points="350,200 450,250 400,350" fill="${accentColor1}" opacity="0.65"/>
            `;
        } else {
            // Mixed design
            shapes = `
                <ellipse cx="256" cy="200" rx="${100 + (seed1 % 50)}" ry="${70 + (seed2 % 40)}" fill="${accentColor1}" opacity="0.7"/>
                <rect x="${150 + (seed2 % 50)}" y="${250 + (seed3 % 50)}" width="${120 + (seed1 % 60)}" height="${100 + (seed2 % 60)}" fill="${accentColor2}" opacity="0.6" rx="20"/>
            `;
        }

        // Create SVG avatar with variety
        const svg = `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${bgColor};stop-opacity:1" />
                    <stop offset="100%" style="stop-color:${accentColor1};stop-opacity:0.8" />
                </linearGradient>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            <rect width="512" height="512" fill="url(#grad1)"/>
            ${shapes}
            <path d="M ${100 + (seed1 % 100)} ${150 + (seed2 % 100)} Q 256 ${100 + (seed3 % 100)} ${350 + (seed1 % 100)} ${200 + (seed2 % 100)}" stroke="${accentColor2}" stroke-width="6" fill="none" opacity="0.5" filter="url(#glow)"/>
            <circle cx="256" cy="480" r="25" fill="${accentColor1}" opacity="0.4"/>
        </svg>`;

        res.set('Content-Type', 'image/svg+xml');
        res.send(svg);

    } catch (error) {
        console.error('Error generating image:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating image: ' + error.message,
        });
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/personas/submit', upload.single('avatar'), async (req, res) => {
    try {
        const { name, description, prompt } = req.body;

        if (!name || !description || !prompt) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required',
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Avatar image is required (upload or generate one)',
            });
        }

        // Save to database
        const persona = new Persona({
            name,
            description,
            prompt,
            avatar: `/uploads/${req.file.filename}`,
        });

        await persona.save();

        res.json({
            success: true,
            message: 'Persona submitted successfully! 🎉',
            personaId: persona._id,
        });

    } catch (error) {
        console.error('Error submitting persona:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting persona: ' + error.message,
        });
    }
});

// Get all personas (for gallery)
app.get('/api/personas', async (req, res) => {
    try {
        const personas = await Persona.find().sort({ createdAt: -1 }).limit(50);
        res.json({
            success: true,
            count: personas.length,
            personas,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching personas',
        });
    }
});

// Get single persona
app.get('/api/personas/:id', async (req, res) => {
    try {
        const persona = await Persona.findById(req.params.id);
        if (!persona) {
            return res.status(404).json({
                success: false,
                message: 'Persona not found',
            });
        }
        res.json({
            success: true,
            persona,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching persona',
        });
    }
});

// Delete persona (admin only - in production add authentication)
app.delete('/api/personas/:id', async (req, res) => {
    try {
        const persona = await Persona.findByIdAndDelete(req.params.id);
        if (!persona) {
            return res.status(404).json({
                success: false,
                message: 'Persona not found',
            });
        }
        
        // Delete avatar file
        const filepath = path.join(__dirname, 'public', persona.avatar);
        if (fs.existsSync(filepath)) {
            fs.unlinkSync(filepath);
        }

        res.json({
            success: true,
            message: 'Persona deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting persona',
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date(),
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        success: false,
        message: err.message || 'Internal server error',
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`
========================================================
🚀 NEXUS Persona Server Running
========================================================
Server: http://localhost:${PORT}
MongoDB: ${MONGODB_URI}
Environment: ${process.env.NODE_ENV || 'development'}
========================================================
    `);
});

module.exports = app;
