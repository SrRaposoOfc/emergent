import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

async def seed_database():
    print("🌱 Seeding database...")

    # Clear existing data
    await db.users.delete_many({})
    await db.products.delete_many({})
    await db.coupons.delete_many({})
    print("✓ Cleared existing data")

    # Create admin user
    admin_user = {
        "id": str(uuid.uuid4()),
        "email": "admin@vapestore.com",
        "name": "Admin User",
        "role": "admin",
        "password_hash": hash_password("admin123"),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_user)
    print(f"✓ Created admin user: admin@vapestore.com / admin123")

    # Create demo customer
    demo_user = {
        "id": str(uuid.uuid4()),
        "email": "demo@customer.com",
        "name": "Demo Customer",
        "role": "customer",
        "password_hash": hash_password("demo123"),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(demo_user)
    print(f"✓ Created demo customer: demo@customer.com / demo123")

    # Create sample products
    products = [
        {
            "id": str(uuid.uuid4()),
            "name": "SMOK Nord 4",
            "description": "Compact pod system with adjustable wattage. Perfect for both MTL and DTL vaping. Features a 2000mAh battery and large e-liquid capacity.",
            "price": 34.99,
            "category": "device",
            "images": [
                "https://images.unsplash.com/photo-1545095088-26a59e3f2717?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1530745342582-0795f23ec976?fm=jpg&q=80&w=800"
            ],
            "stock": 25,
            "rating": 4.5,
            "reviews_count": 12,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Voopoo Drag X Plus",
            "description": "High-performance mod with Gene.TT chipset. Delivers up to 100W with exceptional flavor and vapor production. Premium zinc alloy construction.",
            "price": 49.99,
            "category": "device",
            "images": [
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1530745342582-0795f23ec976?fm=jpg&q=80&w=800"
            ],
            "stock": 18,
            "rating": 4.7,
            "reviews_count": 28,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "GeekVape Aegis Legend 2",
            "description": "Waterproof, shockproof, and dustproof. The ultimate durable mod with 200W max output and AS Chip 3.0 for superior performance.",
            "price": 64.99,
            "category": "device",
            "images": [
                "https://images.unsplash.com/photo-1545095088-26a59e3f2717?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800"
            ],
            "stock": 12,
            "rating": 4.8,
            "reviews_count": 45,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Caliburn G2 Pod System",
            "description": "Sleek and portable pod system with 750mAh battery. Features UN2 Meshed-H coil for intense flavor. Perfect for on-the-go vaping.",
            "price": 24.99,
            "category": "pod",
            "images": [
                "https://images.unsplash.com/photo-1530745342582-0795f23ec976?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1545095088-26a59e3f2717?fm=jpg&q=80&w=800"
            ],
            "stock": 40,
            "rating": 4.6,
            "reviews_count": 34,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "SMOK RPM 4 Pods (3-Pack)",
            "description": "Replacement pods compatible with RPM 4 device. Includes 3 pods with 5ml capacity each. Easy side-fill design for convenience.",
            "price": 12.99,
            "category": "pod",
            "images": [
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1530745342582-0795f23ec976?fm=jpg&q=80&w=800"
            ],
            "stock": 60,
            "rating": 4.3,
            "reviews_count": 18,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Blue Razz Ice E-Liquid",
            "description": "Refreshing blend of blue raspberry with icy menthol finish. 60ml bottle, available in 0mg, 3mg, and 6mg nicotine strengths. 70/30 VG/PG ratio.",
            "price": 19.99,
            "category": "eliquid",
            "images": [
                "https://plus.unsplash.com/premium_photo-1720012345702-967d04d787e1?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800"
            ],
            "stock": 75,
            "rating": 4.7,
            "reviews_count": 56,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Strawberry Cream E-Liquid",
            "description": "Smooth strawberry and cream blend. Premium quality 60ml bottle. Perfect for all-day vaping. 70/30 VG/PG ratio for optimal clouds.",
            "price": 18.99,
            "category": "eliquid",
            "images": [
                "https://plus.unsplash.com/premium_photo-1720012345702-967d04d787e1?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1530745342582-0795f23ec976?fm=jpg&q=80&w=800"
            ],
            "stock": 65,
            "rating": 4.5,
            "reviews_count": 42,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Mango Peach E-Liquid",
            "description": "Tropical fusion of ripe mango and juicy peach. 60ml premium e-liquid with smooth throat hit. Available in multiple nicotine levels.",
            "price": 19.99,
            "category": "eliquid",
            "images": [
                "https://plus.unsplash.com/premium_photo-1720012345702-967d04d787e1?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1545095088-26a59e3f2717?fm=jpg&q=80&w=800"
            ],
            "stock": 50,
            "rating": 4.8,
            "reviews_count": 67,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Mesh Coil Pack (5-Pack)",
            "description": "High-quality mesh coils for enhanced flavor and vapor production. Compatible with most popular devices. Pack of 5 coils.",
            "price": 14.99,
            "category": "accessory",
            "images": [
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1530745342582-0795f23ec976?fm=jpg&q=80&w=800"
            ],
            "stock": 100,
            "rating": 4.4,
            "reviews_count": 23,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "USB-C Fast Charger",
            "description": "Universal USB-C fast charger for vape devices. Smart charging with overcharge protection. 1.5m cable length for convenience.",
            "price": 9.99,
            "category": "accessory",
            "images": [
                "https://images.unsplash.com/photo-1545095088-26a59e3f2717?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800"
            ],
            "stock": 80,
            "rating": 4.2,
            "reviews_count": 15,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Vape Carrying Case",
            "description": "Premium hard-shell carrying case. Protect your device and accessories. Includes foam padding and multiple compartments. Water-resistant.",
            "price": 16.99,
            "category": "accessory",
            "images": [
                "https://images.unsplash.com/photo-1530745342582-0795f23ec976?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800"
            ],
            "stock": 35,
            "rating": 4.6,
            "reviews_count": 29,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Cotton Bacon Prime",
            "description": "Premium organic cotton for rebuilding. Ultra-clean taste, zero break-in time. Perfect wicking material for RDAs and RTAs. 10 strips per pack.",
            "price": 7.99,
            "category": "accessory",
            "images": [
                "https://images.unsplash.com/photo-1579165466814-e646cfa4a3be?fm=jpg&q=80&w=800",
                "https://images.unsplash.com/photo-1545095088-26a59e3f2717?fm=jpg&q=80&w=800"
            ],
            "stock": 120,
            "rating": 4.7,
            "reviews_count": 38,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]

    await db.products.insert_many(products)
    print(f"✓ Created {len(products)} sample products")

    # Create sample coupons
    coupons = [
        {
            "id": str(uuid.uuid4()),
            "code": "WELCOME10",
            "discount_percent": 10.0,
            "expiry_date": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
            "active": True
        },
        {
            "id": str(uuid.uuid4()),
            "code": "SUMMER25",
            "discount_percent": 25.0,
            "expiry_date": (datetime.now(timezone.utc) + timedelta(days=60)).isoformat(),
            "active": True
        },
        {
            "id": str(uuid.uuid4()),
            "code": "VAPE50",
            "discount_percent": 50.0,
            "expiry_date": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
            "active": True
        }
    ]

    await db.coupons.insert_many(coupons)
    print(f"✓ Created {len(coupons)} coupons (WELCOME10, SUMMER25, VAPE50)")

    print("\n✅ Database seeded successfully!")
    print("\n📝 Login credentials:")
    print("   Admin: admin@vapestore.com / admin123")
    print("   Customer: demo@customer.com / demo123")
    print("\n💳 Coupons: WELCOME10 (10%), SUMMER25 (25%), VAPE50 (50%)")

if __name__ == "__main__":
    asyncio.run(seed_database())
