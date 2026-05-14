# ✨ NEXUS - Avatar Character Build

**Create stunning 3D AI personas with animated avatars!**

🎨 **Generate unique 3D avatars** | 🎬 **Smooth animations** | 💾 **Save to database** | 🌍 **Deploy anywhere**

---

## 🌟 Features

- **5 3D Avatar Styles**
  - 3D Sphere with highlights
  - Geometric shapes with depth
  - Organic flowing curves
  - Crystal/Faceted design
  - Swirling energy particles

- **Beautiful Animations**
  - Background gradient shifts
  - Smooth form transitions
  - Bouncing avatar preview
  - Gallery hover effects
  - 10+ CSS animations

- **Full-Stack Application**
  - Express.js backend
  - MongoDB database
  - File upload system
  - RESTful API
  - Responsive UI

---

## 🚀 Quick Start

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start MongoDB
Start-Service MongoDB

# 3. Run server
node app.js

# 4. Open browser
# http://localhost:5000
```

### Create a Persona

1. Enter **Persona Name** (e.g., "Max")
2. Enter **Description** (e.g., "A water-drinking dragon")
3. Enter **AI Prompt** (e.g., "drinking water")
4. Click **"✨ Generate Image"** to create 3D avatar
5. Click **"🚀 Submit Persona"** to save
6. View in **Community Submissions** gallery

---

## 📁 Project Structure

```
Avather Char/
├── app.js                      # Express server
├── public/
│   ├── index.html             # Frontend UI
│   └── uploads/               # Avatar storage
├── .env                       # Configuration
├── package.json              # Dependencies
├── DEPLOYMENT_GUIDE.md       # Deployment steps
├── QUICK_DEPLOY.md           # Fast deploy guide
├── SETUP_GUIDE.md            # Local setup
└── MONGODB_SETUP.md          # Database help
```

---

## 🔧 Configuration

Create `.env` file:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/nexus-personas
```

### MongoDB Options

**Local (Development):**
```env
MONGODB_URI=mongodb://localhost:27017/nexus-personas
```

**Cloud (MongoDB Atlas):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nexus-personas
```

---

## 🌐 Live Deployment

### Deploy to Railway (Recommended - 5 minutes)

1. Push code to GitHub:
   ```bash
   git push origin main
   ```

2. Go to: https://railway.app
3. New Project → Deploy from GitHub repo
4. Select `Avather-Character-Build`
5. Click Deploy
6. Add MongoDB service
7. Get live URL

**Live at:** `https://your-app.up.railway.app`

### Deploy to Render

1. Go to: https://render.com
2. New → Web Service
3. Connect GitHub repository
4. Configure:
   - Build: `npm install`
   - Start: `node app.js`
5. Add MongoDB Atlas connection string
6. Deploy

**Live at:** `https://your-app.onrender.com`

### Deploy to Heroku

```bash
heroku create your-app-name
git push heroku main
```

---

## 📚 API Endpoints

### Generate Avatar
```bash
POST /api/generate-image
Content-Type: application/json

{
  "prompt": "beautiful dragon"
}
```

### Submit Persona
```bash
POST /api/personas/submit
Content-Type: multipart/form-data

{
  "name": "Max",
  "description": "A water dragon",
  "prompt": "drinking water",
  "avatar": <file>
}
```

### Get All Personas
```bash
GET /api/personas
```

### Get Single Persona
```bash
GET /api/personas/:id
```

### Delete Persona
```bash
DELETE /api/personas/:id
```

### Health Check
```bash
GET /api/health
```

---

## 🛠️ Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript
- SVG animations
- Fetch API

**Backend:**
- Node.js
- Express.js
- Mongoose
- Multer

**Database:**
- MongoDB (Local or Atlas)

**Deployment:**
- Railway
- Render
- Heroku
- DigitalOcean

---

## 📖 Documentation

- **[QUICK_DEPLOY.md](./QUICK_DEPLOY.md)** - Deploy in 10 minutes
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Detailed deployment guide
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Local setup guide
- **[MONGODB_SETUP.md](./MONGODB_SETUP.md)** - Database setup
- **[QUICKSTART.md](./QUICKSTART.md)** - Quick start guide
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture

---

## 🎓 Learning Resources

This project demonstrates:
- Full-stack web development
- RESTful API design
- Database integration
- File upload handling
- SVG animations
- Cloud deployment
- Git & GitHub workflow

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
Start-Service MongoDB
```

### Port Already in Use
```env
# .env
PORT=3000
```

### Multer File Upload Issues
```bash
# Create uploads directory
mkdir public/uploads
```

---

## 📝 License

MIT License - Feel free to use and modify!

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to GitHub
5. Open Pull Request

---

## 💬 Support

- Check documentation files
- Review code comments
- Check browser console (F12)
- Check server logs

---

## 🎯 Features Coming Soon

- [ ] User authentication
- [ ] Persona sharing
- [ ] Advanced customization
- [ ] Social features
- [ ] Analytics

---

## 📊 Project Stats

- **Lines of Code:** 1000+
- **API Endpoints:** 6
- **Database Collections:** 1
- **Animations:** 10+
- **Avatar Styles:** 5

---

## 🌍 Live Demo

Visit: **[Your Live URL Here](https://your-app.up.railway.app)**

---

## 📮 Contact

- **GitHub:** https://github.com/GUNDESANDEEP/Avather-Character-Build
- **Created:** May 14, 2026

---

## ⭐ Show Your Support

If you like this project, please:
- ⭐ Star the repository
- 🍴 Fork it
- 📢 Share it with friends
- 💬 Leave feedback

---

**Made with ❤️ using Node.js, Express, and MongoDB**

🚀 **Happy Avatar Creating!**
