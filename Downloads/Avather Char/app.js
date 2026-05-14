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
        
        console.log('Upload file check:', { mimetype: file.mimetype, ext: fileExt, originalname: file.originalname });
        
        if (allowedMimes.includes(file.mimetype) || allowedExtensions.includes(fileExt)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only images allowed.'));
        }
    },
});

// Routes

// Image generation endpoint with enhanced 3D effects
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
        const highlightHue = ((seed1 + 180) % 360);
        
        const bgColor = `hsl(${bgHue}, ${60 + (seed2 % 30)}%, ${50 + (seed3 % 30)}%)`;
        const accentColor1 = `hsl(${accentHue1}, ${70 + (seed2 % 20)}%, ${50 + (seed3 % 20)}%)`;
        const accentColor2 = `hsl(${accentHue2}, ${70 + (seed2 % 20)}%, ${50 + (seed3 % 20)}%)`;
        const highlightColor = `hsl(${highlightHue}, ${80 + (seed3 % 20)}%, ${60 + (seed2 % 20)}%)`;

        // Generate variety in shapes using different random values
        const shapeType = seed1 % 5;
        const complexity = seed2 % 5;
        
        let shapes = '';
        
        if (shapeType === 0) {
            // 3D Sphere design with multiple layers
            shapes = `
                <g filter="url(#shadow)">
                    <circle cx="256" cy="220" r="100" fill="${accentColor2}" opacity="0.9"/>
                    <circle cx="256" cy="220" r="100" fill="url(#radialGrad1)" opacity="0.6"/>
                    <circle cx="220" cy="190" r="40" fill="${highlightColor}" opacity="0.4" filter="url(#glow)"/>
                </g>
                <circle cx="180" cy="280" r="${50 + (seed2 % 30)}" fill="${accentColor1}" opacity="0.7" filter="url(#glow)"/>
                <ellipse cx="320" cy="300" rx="${60 + (seed3 % 30)}" ry="${40 + (seed2 % 20)}" fill="${accentColor2}" opacity="0.6" filter="url(#glow)"/>
                <circle cx="256" cy="400" r="${30 + (seed1 % 20)}" fill="${highlightColor}" opacity="0.5"/>
            `;
        } else if (shapeType === 1) {
            // Geometric 3D shapes
            shapes = `
                <g filter="url(#shadow)">
                    <polygon points="256,100 320,200 200,200" fill="${accentColor1}" opacity="0.8"/>
                    <polygon points="256,100 340,220 320,200" fill="${highlightColor}" opacity="0.6"/>
                </g>
                <rect x="150" y="250" width="120" height="120" fill="${accentColor2}" opacity="0.7" rx="20" filter="url(#glow)"/>
                <circle cx="320" cy="200" r="45" fill="${accentColor1}" opacity="0.6" filter="url(#glow)"/>
                <polygon points="256,400 280,450 232,450" fill="${highlightColor}" opacity="0.5"/>
            `;
        } else if (shapeType === 2) {
            // Organic flowing design with 3D depth
            shapes = `
                <g filter="url(#shadow)">
                    <path d="M 200 150 Q 256 100 312 150 Q 320 200 312 250 Q 256 280 200 250 Q 192 200 200 150" fill="${accentColor1}" opacity="0.8"/>
                    <path d="M 200 150 Q 280 120 312 150" fill="none" stroke="${highlightColor}" stroke-width="4" opacity="0.6"/>
                </g>
                <circle cx="180" cy="300" r="50" fill="${accentColor2}" opacity="0.7" filter="url(#glow)"/>
                <ellipse cx="320" cy="320" rx="60" ry="50" fill="${accentColor1}" opacity="0.6" filter="url(#glow)"/>
                <path d="M 100 400 Q 256 420 400 400" stroke="${highlightColor}" stroke-width="8" fill="none" opacity="0.5" filter="url(#glow)"/>
            `;
        } else if (shapeType === 3) {
            // Crystal/Faceted design
            shapes = `
                <g filter="url(#shadow)">
                    <polygon points="256,80 310,160 280,200 200,200 170,160" fill="${accentColor1}" opacity="0.8"/>
                    <polygon points="310,160 360,200 280,200" fill="${highlightColor}" opacity="0.7"/>
                    <polygon points="200,200 280,200 250,280 170,240" fill="${accentColor2}" opacity="0.7"/>
                </g>
                <circle cx="256" cy="340" r="60" fill="${accentColor1}" opacity="0.6" filter="url(#glow)"/>
                <polygon points="180,400 256,430 332,400" fill="${highlightColor}" opacity="0.5"/>
            `;
        } else {
            // Abstract swirling energy design
            shapes = `
                <g filter="url(#shadow)">
                    <path d="M 256 100 Q 300 150 280 220 Q 240 260 180 240 Q 160 180 200 140 Q 228 120 256 100" fill="${accentColor1}" opacity="0.8"/>
                    <path d="M 256 100 Q 310 140 300 220" fill="none" stroke="${highlightColor}" stroke-width="5" opacity="0.6" filter="url(#glow)"/>
                </g>
                <circle cx="280" cy="280" r="45" fill="${accentColor2}" opacity="0.7" filter="url(#glow)"/>
                <circle cx="200" cy="300" r="50" fill="${accentColor1}" opacity="0.6" filter="url(#glow)"/>
                <path d="M 150 380 Q 256 420 350 380" stroke="${highlightColor}" stroke-width="6" fill="none" opacity="0.5" filter="url(#glow)"/>
                <circle cx="256" cy="450" r="20" fill="${highlightColor}" opacity="0.4" filter="url(#glow)"/>
            `;
        }

        // Create enhanced SVG avatar with 3D effects and animations
        const svg = `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${bgColor};stop-opacity:1" />
                    <stop offset="50%" style="stop-color:${accentColor1};stop-opacity:0.9" />
                    <stop offset="100%" style="stop-color:${accentColor2};stop-opacity:0.8" />
                </linearGradient>
                <radialGradient id="radialGrad1" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" style="stop-color:${highlightColor};stop-opacity:0.8" />
                    <stop offset="100%" style="stop-color:${accentColor1};stop-opacity:0.2" />
                </radialGradient>
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="3" dy="6" stdDeviation="4" flood-opacity="0.3"/>
                </filter>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
                <style>
                    @keyframes float {
                        0%, 100% { transform: translateY(0px) rotateZ(0deg); }
                        50% { transform: translateY(-10px) rotateZ(2deg); }
                    }
                    @keyframes glow-pulse {
                        0%, 100% { opacity: 0.5; }
                        50% { opacity: 1; }
                    }
                    .float-shape { animation: float 3s ease-in-out infinite; }
                    .glow-pulse { animation: glow-pulse 2s ease-in-out infinite; }
                </style>
            </defs>
            <!-- Background with gradient -->
            <rect width="512" height="512" fill="url(#grad1)"/>
            
            <!-- 3D Depth Layer -->
            <ellipse cx="256" cy="480" rx="120" ry="30" fill="${accentColor2}" opacity="0.15"/>
            
            <!-- Main Shapes with animations -->
            <g class="float-shape">
                ${shapes}
            </g>
            
            <!-- Animated light rays -->
            <g opacity="0.3" class="glow-pulse" filter="url(#glow)">
                <path d="M 200 100 Q 230 200 200 300" stroke="${highlightColor}" stroke-width="3" fill="none"/>
                <path d="M 256 80 L 256 200" stroke="${highlightColor}" stroke-width="3" fill="none"/>
                <path d="M 312 100 Q 286 200 312 300" stroke="${highlightColor}" stroke-width="3" fill="none"/>
            </g>
            
            <!-- Accent particles -->
            <circle cx="${100 + (seed1 % 100)}" cy="${150 + (seed2 % 100)}" r="4" fill="${highlightColor}" opacity="0.6" class="glow-pulse" filter="url(#glow)"/>
            <circle cx="${350 + (seed1 % 100)}" cy="${180 + (seed3 % 100)}" r="3" fill="${highlightColor}" opacity="0.5" class="glow-pulse" filter="url(#glow)"/>
            <circle cx="${256 + (seed2 % 80)}" cy="${420 + (seed3 % 60)}" r="5" fill="${highlightColor}" opacity="0.7" class="glow-pulse" filter="url(#glow)"/>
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
        console.log('Submit request received');
        console.log('Body:', req.body);
        console.log('File:', req.file);
        
        const { name, description, prompt } = req.body;

        // Validate required fields
        if (!name || !description || !prompt) {
            console.log('Missing fields:', { name: !!name, description: !!description, prompt: !!prompt });
            return res.status(400).json({
                success: false,
                message: 'All fields are required (name, description, prompt)',
                missing: {
                    name: !name,
                    description: !description,
                    prompt: !prompt
                }
            });
        }

        if (!req.file) {
            console.log('No file uploaded');
            return res.status(400).json({
                success: false,
                message: 'Avatar image is required (upload or generate one)',
            });
        }

        console.log('Creating persona:', { name, description, prompt, avatar: req.file.filename });

        // Save to database
        const persona = new Persona({
            name,
            description,
            prompt,
            avatar: `/uploads/${req.file.filename}`,
        });

        await persona.save();
        console.log('Persona saved:', persona._id);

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
    // Handle multer errors
    if (err instanceof multer.MulterError) {
        console.error('Multer error:', err);
        return res.status(400).json({
            success: false,
            message: 'File upload error: ' + err.message,
        });
    }
    
    // Handle other errors
    console.error('Middleware error:', err);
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
