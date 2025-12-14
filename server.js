/**
 * ProVeloce Unified Backend Server
 * 
 * This is the main entry point that orchestrates all microservices:
 * - Module1 (Auth Service) - Port 5001
 * - Module-2 (Matching Service) - Port 5002
 * - Module-2 AI Engine (FastAPI) - Port 8001
 * - Module-5 (Admin + Chat Service) - Port 5003
 * 
 * Note: For production, each service should run independently.
 * This unified server is for development and testing purposes.
 */

const { spawn, exec } = require('child_process');
const path = require('path');
require('dotenv').config();

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

// Service configurations
const services = [
  {
    name: 'Module-2 AI Engine',
    port: 8001,
    path: 'Module-2/ai_engine',
    command: 'py',
    args: ['-m', 'uvicorn', 'app:app', '--host', '0.0.0.0', '--port', '8001'],
    color: colors.magenta,
    emoji: '🤖',
    requiresMongo: false,
  },
  {
    name: 'Module-2 Matching',
    port: 5002,
    path: 'Module-2',
    command: 'node',
    args: ['server.js'],
    color: colors.blue,
    emoji: '🔍',
    requiresMongo: false,
  },
  {
    name: 'Module1 Auth',
    port: 5001,
    path: 'Module1',
    command: 'node',
    args: ['server.js'],
    color: colors.green,
    emoji: '🔐',
    requiresMongo: true,
  },
  {
    name: 'Module-5 Admin',
    port: 5003,
    path: 'Module-5',
    command: 'node',
    args: ['server.js'],
    color: colors.cyan,
    emoji: '💬',
    requiresMongo: true,
  },
];

let runningProcesses = [];

function log(service, message, isError = false) {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] ${service.emoji} ${service.name}:`;
  if (isError) {
    console.error(`${service.color}${prefix}${colors.reset} ${colors.red}${message}${colors.reset}`);
  } else {
    console.log(`${service.color}${prefix}${colors.reset} ${message}`);
  }
}

function startService(service) {
  return new Promise((resolve, reject) => {
    const servicePath = path.join(__dirname, service.path);
    
    console.log(`${service.color}Starting ${service.emoji} ${service.name} on port ${service.port}...${colors.reset}`);
    
    const proc = spawn(service.command, service.args, {
      cwd: servicePath,
      shell: true,
      env: {
        ...process.env,
        PORT: service.port.toString(),
      },
    });
    
    proc.stdout.on('data', (data) => {
      log(service, data.toString().trim());
    });
    
    proc.stderr.on('data', (data) => {
      const message = data.toString().trim();
      // Some services log to stderr even for non-error messages
      if (message.toLowerCase().includes('error') || message.toLowerCase().includes('failed')) {
        log(service, message, true);
      } else {
        log(service, message);
      }
    });
    
    proc.on('close', (code) => {
      log(service, `Process exited with code ${code}`, code !== 0);
    });
    
    proc.on('error', (err) => {
      log(service, `Failed to start: ${err.message}`, true);
      reject(err);
    });
    
    runningProcesses.push({ service, process: proc });
    
    // Give service time to start
    setTimeout(() => resolve(proc), 2000);
  });
}

async function checkMongoDBConnection() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.log(`${colors.yellow}⚠️  MONGO_URI not set in environment${colors.reset}`);
    console.log(`${colors.yellow}   MongoDB-dependent services (Module1, Module-5) may fail to start${colors.reset}`);
    console.log(`${colors.yellow}   Set MONGO_URI in .env file or use setup.js to configure${colors.reset}`);
    return false;
  }
  console.log(`${colors.green}✓ MONGO_URI found${colors.reset}`);
  return true;
}

async function startAllServices() {
  console.log(`\n${colors.bright}${colors.cyan}========================================${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}  ProVeloce Unified Backend Server${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}========================================${colors.reset}\n`);
  
  // Check MongoDB
  const mongoAvailable = await checkMongoDBConnection();
  
  console.log(`\n${colors.yellow}Starting services...${colors.reset}\n`);
  
  for (const service of services) {
    if (service.requiresMongo && !mongoAvailable) {
      console.log(`${colors.yellow}⏭️  Skipping ${service.name} (requires MongoDB)${colors.reset}`);
      continue;
    }
    
    try {
      await startService(service);
    } catch (err) {
      console.error(`${colors.red}Failed to start ${service.name}: ${err.message}${colors.reset}`);
    }
  }
  
  console.log(`\n${colors.bright}${colors.green}========================================${colors.reset}`);
  console.log(`${colors.bright}${colors.green}  All Services Started!${colors.reset}`);
  console.log(`${colors.bright}${colors.green}========================================${colors.reset}\n`);
  
  console.log(`${colors.cyan}Service Endpoints:${colors.reset}`);
  services.forEach((service) => {
    const status = !service.requiresMongo || mongoAvailable ? '✓' : '⏭️';
    console.log(`  ${status} ${service.emoji} ${service.name}: http://localhost:${service.port}`);
  });
  
  console.log(`\n${colors.cyan}API Documentation:${colors.reset}`);
  console.log(`  📚 Swagger UI:  http://localhost:8001/docs`);
  console.log(`  📖 ReDoc:       http://localhost:8001/redoc`);
  
  console.log(`\n${colors.yellow}Press Ctrl+C to stop all services${colors.reset}\n`);
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log(`\n${colors.yellow}Shutting down all services...${colors.reset}`);
  runningProcesses.forEach(({ service, process }) => {
    console.log(`${colors.yellow}Stopping ${service.name}...${colors.reset}`);
    process.kill('SIGINT');
  });
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log(`\n${colors.yellow}Received SIGTERM, shutting down...${colors.reset}`);
  runningProcesses.forEach(({ service, process }) => {
    process.kill('SIGTERM');
  });
  process.exit(0);
});

// Start all services
startAllServices().catch((err) => {
  console.error(`${colors.red}Failed to start services: ${err.message}${colors.reset}`);
  process.exit(1);
});
