# MongoDB Setup for Windows - Complete Guide

## 🗄️ MongoDB Installation & Setup

### Option 1: Local MongoDB (Recommended for Development)

#### Download & Install

1. **Download MongoDB Community Edition:**
   - Go to: https://www.mongodb.com/try/download/community
   - Select **Windows**
   - Click **Download**

2. **Run the Installer:**
   - Double-click `mongodb-windows-x86_64-*.msi`
   - Choose "Complete" installation
   - Check "Install MongoDB as a Service"
   - Check "Run the MongoDB Community Server as a Windows Service"
   - Install for "All Users"
   - Click "Install"

3. **Verify Installation:**
   Open PowerShell and run:
   ```powershell
   # Check if MongoDB service is running
   Get-Service MongoDB
   
   # Output should show:
   # Status   Name               DisplayName
   # ------   ----               -----------
   # Running  MongoDB            MongoDB
   ```

#### Start/Stop MongoDB Service

```powershell
# Start MongoDB
Start-Service MongoDB

# Stop MongoDB
Stop-Service MongoDB

# Restart MongoDB
Restart-Service MongoDB

# Check status
Get-Service MongoDB | Select-Object Status, Name, DisplayName
```

#### Connect to MongoDB

```powershell
# Open MongoDB shell (if installed)
mongosh
# or
mongo

# You should see:
# test>
```

---

### Option 2: MongoDB Atlas (Cloud - Free Tier Recommended)

#### Create Free MongoDB Atlas Account

1. **Go to:** https://www.mongodb.com/cloud/atlas
2. **Click "Try Free"** or **Sign Up**
3. **Create Account:** (Use email)
4. **Create Organization & Project**

#### Create a Cluster

1. **Click "Build a Database"**
2. **Select "Free" tier (M0)**
3. **Select Region** (closest to you)
4. **Click "Create"** (takes 1-2 minutes)

#### Get Connection String

1. **Click "Drivers"**
2. **Select "Node.js"** driver
3. **Copy the connection string:**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/nexus-personas?retryWrites=true&w=majority
   ```

#### Create Database User

1. **Go to "Database Access"**
2. **Click "Add New Database User"**
3. **Username:** `nexus-user` (or any name)
4. **Password:** Generate strong password
5. **User Privileges:** "Read and write to any database"
6. **Click "Add User"**

#### Whitelist IP Address

1. **Go to "Network Access"**
2. **Click "Add IP Address"**
3. **Select "Allow access from anywhere"** (for dev)
4. **Click "Confirm"**

#### Update `.env` File

```env
MONGODB_URI=mongodb+srv://nexus-user:your_password@cluster.mongodb.net/nexus-personas?retryWrites=true&w=majority
PORT=5000
NODE_ENV=development
```

**Replace:**
- `nexus-user` → Your username
- `your_password` → Your password
- `cluster` → Your cluster name (from connection string)

---

## 🔗 Configure `.env` File

Edit `.env` in your project directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Local (Development)
MONGODB_URI=mongodb://localhost:27017/nexus-personas

# MongoDB Atlas (Cloud)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nexus-personas?retryWrites=true&w=majority

# File Upload Settings
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./public/uploads
```

### Uncomment the one you want to use:
- **Local MongoDB:** Keep `mongodb://localhost:27017/nexus-personas`
- **MongoDB Atlas:** Replace the `mongodb+srv://...` URL and comment out local

---

## ✅ Verify MongoDB Connection

### Run Test Command

```powershell
# Start Node.js and test MongoDB
node -e "
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/nexus-personas', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully!');
  process.exit(0);
})
.catch((err) => {
  console.log('❌ MongoDB Connection Failed:');
  console.log(err.message);
  process.exit(1);
});
"
```

**Success Output:**
```
✅ MongoDB Connected Successfully!
```

**Error Output:**
```
❌ MongoDB Connection Failed:
connect ECONNREFUSED 127.0.0.1:27017
```
→ Make sure MongoDB service is running: `Start-Service MongoDB`

---

## 🛠️ Common MongoDB Issues

### Issue 1: "connect ECONNREFUSED"
**Problem:** MongoDB service is not running

**Solution:**
```powershell
Start-Service MongoDB
```

### Issue 2: "MongooseError: Operation insertOne failed"
**Problem:** Database authentication failed

**Solution:**
- Check username/password in `.env`
- URL-encode special characters in password
- Example: `P@ss#word` → `P%40ss%23word`

### Issue 3: "Cannot connect to MongoDB Atlas"
**Problem:** IP not whitelisted or wrong connection string

**Solution:**
1. Go to MongoDB Atlas → Network Access
2. Add your IP: "Add IP Address"
3. Select "Allow access from anywhere" (for dev)
4. Check connection string is correct in `.env`

### Issue 4: "Database maxPoolSize exceeded"
**Problem:** Too many connections

**Solution:** Check if multiple app instances are running
```powershell
# Find processes using port 5000
Get-NetTCPConnection -LocalPort 5000
```

---

## 📊 View MongoDB Data

### Using MongoDB Compass (GUI)

1. **Download:** https://www.mongodb.com/products/compass
2. **Install** and open
3. **Connection String:** `mongodb://localhost:27017`
4. **Browse databases** and collections visually

### Using mongosh (CLI)

```bash
# Connect to local MongoDB
mongosh

# Or with connection string
mongosh mongodb://localhost:27017

# Switch to database
use nexus-personas

# View collections
show collections

# View documents
db.personas.find()

# View formatted
db.personas.find().pretty()

# Count documents
db.personas.countDocuments()

# Delete all documents
db.personas.deleteMany({})

# Exit
exit
```

---

## 🔄 Backup & Restore MongoDB

### Backup Local Database

```powershell
# Backup to file
mongodump --db nexus-personas --out ./backup
```

### Restore Database

```powershell
# Restore from backup
mongorestore --db nexus-personas ./backup/nexus-personas
```

### Export as JSON

```powershell
# Export collection
mongoexport --db nexus-personas --collection personas --out personas.json
```

---

## 🎯 Summary

### Local MongoDB Setup (Quick)
```powershell
# 1. Start service
Start-Service MongoDB

# 2. Run your app
node app.js

# 3. App connects to mongodb://localhost:27017
```

### MongoDB Atlas Setup (Cloud)
```
1. Create account at mongodb.com/cloud/atlas
2. Create free M0 cluster
3. Get connection string
4. Update .env with connection string
5. Run your app - connects to cloud
```

### Both options work with the same code!
Just change the `MONGODB_URI` in `.env`

---

## 📚 Useful MongoDB Resources

- **Docs:** https://docs.mongodb.com
- **Compass:** https://www.mongodb.com/products/compass
- **Atlas:** https://www.mongodb.com/cloud/atlas
- **mongosh:** https://www.mongodb.com/docs/mongosh
- **Mongoose:** https://mongoosejs.com

---

**Ready? Start with:** `Start-Service MongoDB` then `node app.js` 🚀
