/**
 * ProVeloce Setup Script
 * 
 * This script helps configure MongoDB Atlas and create .env files
 * for all modules.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(prompt) {
    return new Promise((resolve) => {
        rl.question(prompt, resolve);
    });
}

const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
};

function log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

async function createEnvFile(modulePath, content) {
    const envPath = path.join(__dirname, modulePath, '.env');
    fs.writeFileSync(envPath, content);
    log(`  ✓ Created ${envPath}`, colors.green);
}

async function setup() {
    log('\n========================================', colors.cyan);
    log('  ProVeloce Backend Setup Wizard', colors.cyan);
    log('========================================\n', colors.cyan);

    log('This script will help you set up MongoDB Atlas and configure all modules.\n', colors.yellow);

    // MongoDB Atlas Setup Instructions
    log('📋 MongoDB Atlas Setup Instructions:', colors.bright);
    log('');
    log('1. Go to https://www.mongodb.com/cloud/atlas/register', colors.blue);
    log('2. Sign up for a free account (or log in)', colors.blue);
    log('3. Create a new project (e.g., "ProVeloce")', colors.blue);
    log('4. Click "Build a Database"', colors.blue);
    log('5. Select "M0" (FREE tier)', colors.blue);
    log('6. Choose a cloud provider and region (any will work)', colors.blue);
    log('7. Click "Create"', colors.blue);
    log('8. Create a database user:', colors.blue);
    log('   - Username: proveloce', colors.blue);
    log('   - Password: (choose a strong password)', colors.blue);
    log('9. Add IP Address: Click "Add My Current IP Address" or "0.0.0.0/0" for testing', colors.blue);
    log('10. Click "Connect" > "Connect your application"', colors.blue);
    log('11. Copy the connection string (starts with mongodb+srv://)', colors.blue);
    log('');

    const mongoUri = await question(`\n${colors.cyan}Enter your MongoDB Atlas connection string (or press Enter to skip): ${colors.reset}`);

    let finalMongoUri = mongoUri.trim();

    if (!finalMongoUri) {
        log('\n⚠️  No MongoDB URI provided. Using placeholder.', colors.yellow);
        log('Module1 and Module-5 will not work until MongoDB is configured.', colors.yellow);
        finalMongoUri = 'mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster.xxxxx.mongodb.net/proveloce?retryWrites=true&w=majority';
    } else {
        // Validate the connection string format
        if (!finalMongoUri.startsWith('mongodb://') && !finalMongoUri.startsWith('mongodb+srv://')) {
            log('\n⚠️  Invalid MongoDB URI format. Should start with mongodb:// or mongodb+srv://', colors.yellow);
        } else {
            log('\n✓ MongoDB URI accepted!', colors.green);
        }
    }

    // Generate JWT secrets
    const jwtSecret = generateSecret(64);
    const jwtRefreshSecret = generateSecret(64);

    log('\n🔧 Creating .env files for all modules...\n', colors.cyan);

    // Create Module1 .env
    const module1Env = `# Module1 - Auth Service Configuration
PORT=5001
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=${finalMongoUri.replace(/\/[^/?]+\?/, '/proveloce_auth?')}

# JWT Configuration
JWT_SECRET=${jwtSecret}
JWT_REFRESH_SECRET=${jwtRefreshSecret}
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:5173

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
`;
    await createEnvFile('Module1', module1Env);

    // Create Module-2 .env
    const module2Env = `# Module-2 - Matching Service Configuration
PORT=5002
NODE_ENV=development

# AI Engine URL
AI_ENGINE_URL=http://localhost:8001
`;
    await createEnvFile('Module-2', module2Env);

    // Create Module-5 .env
    const module5Env = `# Module-5 - Admin + Chat Service Configuration
PORT=5003
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=${finalMongoUri.replace(/\/[^/?]+\?/, '/proveloce_admin?')}

# JWT Configuration
JWT_SECRET=${jwtSecret}
JWT_REFRESH_SECRET=${jwtRefreshSecret}
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Frontend URL (for CORS and notifications)
FRONTEND_URL=http://localhost:3000
`;
    await createEnvFile('Module-5', module5Env);

    // Create root .env
    const rootEnv = `# ProVeloce Unified Backend Configuration
NODE_ENV=development

# MongoDB Configuration (shared)
MONGO_URI=${finalMongoUri}

# JWT Configuration (shared)
JWT_SECRET=${jwtSecret}
JWT_REFRESH_SECRET=${jwtRefreshSecret}

# Service Ports
MODULE1_PORT=5001
MODULE2_PORT=5002
MODULE5_PORT=5003
AI_ENGINE_PORT=8001
`;
    fs.writeFileSync(path.join(__dirname, '.env'), rootEnv);
    log(`  ✓ Created ${path.join(__dirname, '.env')}`, colors.green);

    log('\n========================================', colors.green);
    log('  Setup Complete!', colors.green);
    log('========================================\n', colors.green);

    log('Next steps:', colors.cyan);
    log('1. Install dependencies: npm run install:all', colors.blue);
    log('2. Start all services:   npm run start:all', colors.blue);
    log('3. Or run unified server: npm start', colors.blue);
    log('');
    log('API Endpoints (after starting):', colors.cyan);
    log('  • AI Engine:       http://localhost:8001', colors.blue);
    log('  • Swagger UI:      http://localhost:8001/docs', colors.blue);
    log('  • Matching API:    http://localhost:5002', colors.blue);
    log('  • Auth API:        http://localhost:5001', colors.blue);
    log('  • Admin/Chat API:  http://localhost:5003', colors.blue);
    log('');

    rl.close();
}

function generateSecret(length = 64) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

setup().catch((err) => {
    console.error('Setup failed:', err);
    rl.close();
    process.exit(1);
});
