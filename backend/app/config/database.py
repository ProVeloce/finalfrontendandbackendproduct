"""
Database Configuration
MongoDB connection using Motor (async driver)
Falls back to mongomock for testing when MongoDB is not available
"""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import logging
import os

from app.config.settings import settings

logger = logging.getLogger(__name__)


class Database:
    """Database connection manager"""
    
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None
    connected: bool = False
    using_mock: bool = False
    
    @classmethod
    async def connect(cls):
        """Connect to MongoDB or use mock for testing"""
        # Check if we should use mock database
        use_mock = os.environ.get("USE_MOCK_DB", "false").lower() == "true"
        
        if use_mock:
            await cls._connect_mock()
            return
        
        # Try real MongoDB connection
        try:
            cls.client = AsyncIOMotorClient(
                settings.MONGO_URI,
                serverSelectionTimeoutMS=5000  # 5 second timeout
            )
            cls.db = cls.client[settings.DATABASE_NAME]
            
            # Ping to verify connection
            await cls.client.admin.command('ping')
            cls.connected = True
            cls.using_mock = False
            logger.info(f"✅ Connected to MongoDB: {settings.DATABASE_NAME}")
        except Exception as e:
            logger.warning(f"⚠️ MongoDB not available: {e}")
            logger.info("📦 Falling back to in-memory mock database for testing...")
            await cls._connect_mock()
    
    @classmethod
    async def _connect_mock(cls):
        """Connect to mock MongoDB for testing"""
        try:
            from mongomock_motor import AsyncMongoMockClient
            cls.client = AsyncMongoMockClient()
            cls.db = cls.client[settings.DATABASE_NAME]
            cls.connected = True
            cls.using_mock = True
            logger.info(f"✅ Connected to Mock MongoDB: {settings.DATABASE_NAME}")
            print("📦 Using in-memory mock database (data will not persist)")
        except ImportError:
            logger.error("❌ mongomock-motor not installed. Install with: pip install mongomock-motor")
            cls.connected = False
    
    @classmethod
    async def disconnect(cls):
        """Disconnect from MongoDB"""
        if cls.client and not cls.using_mock:
            cls.client.close()
            logger.info("Disconnected from MongoDB")
    
    @classmethod
    def get_db(cls) -> AsyncIOMotorDatabase:
        """Get database instance"""
        if cls.db is None:
            raise RuntimeError("Database not connected. Call Database.connect() first.")
        return cls.db
    
    @classmethod
    def get_collection(cls, name: str):
        """Get a collection by name"""
        return cls.get_db()[name]


# Collections shortcuts
def users_collection():
    return Database.get_collection("users")

def experts_collection():
    return Database.get_collection("experts")

def refresh_tokens_collection():
    return Database.get_collection("refresh_tokens")

def tasks_collection():
    return Database.get_collection("tasks")

def chats_collection():
    return Database.get_collection("chats")

def messages_collection():
    return Database.get_collection("messages")

def notifications_collection():
    return Database.get_collection("notifications")

def audit_logs_collection():
    return Database.get_collection("audit_logs")

def disputes_collection():
    return Database.get_collection("disputes")

def payments_collection():
    return Database.get_collection("payments")

def subscriptions_collection():
    return Database.get_collection("subscriptions")

def email_logs_collection():
    return Database.get_collection("email_logs")
