import os
import sys

# 1. Seed Auth Service
def seed_auth():
    auth_abs = os.path.abspath('services/auth-service')
    sys.path.insert(0, auth_abs)
    from app.database.session import SessionLocal
    from app.repositories.auth_repository import AuthRepository
    from app.core.security import hash_password
    from app.models.user_auth import UserRole

    db = SessionLocal()
    repo = AuthRepository(db)
    users = [
        ("john.doe@example.com", "user123", UserRole.USER),
        ("sarah.connor@example.com", "user123", UserRole.USER),
        ("contact@greenearth.org", "ngo123", UserRole.NGO),
        ("info@foodbank.org", "ngo123", UserRole.NGO)
    ]
    auth_map = {}
    for email, pwd, role in users:
        existing = repo.get_by_email(email)
        if not existing:
            u = repo.create(email=email, hashed_password=hash_password(pwd), role=role)
            auth_map[email] = u.id
            print(f"[+] Auth created: {email} -> {u.id}")
        else:
            existing.hashed_password = hash_password(pwd)
            db.commit()
            auth_map[email] = existing.id
            print(f"[*] Auth updated: {email} -> {existing.id}")
    db.close()
    sys.path.remove(auth_abs)

    for mod in list(sys.modules.keys()):
        if mod.startswith("app"):
            del sys.modules[mod]
            
    return auth_map

# 2. Seed User Profiles
def seed_users(auth_map):
    user_abs = os.path.abspath('services/user-service')
    sys.path.insert(0, user_abs)
    from app.database.session import SessionLocal
    from app.repositories.user_repository import UserRepository
    from app.schemas.user import UserProfileCreate

    db = SessionLocal()
    repo = UserRepository(db)
    profiles = [
        (auth_map["john.doe@example.com"], "John Doe", "john.doe@example.com", "+1-555-0101", "Community volunteer & avid gardener.", "Downtown"),
        (auth_map["sarah.connor@example.com"], "Sarah Connor", "sarah.connor@example.com", "+1-555-0102", "Blood donor advocate & social activist.", "Uptown")
    ]
    for auth_id, name, email, phone, bio, loc in profiles:
        existing = repo.get_by_auth_id(auth_id)
        if not existing:
            repo.create(UserProfileCreate(auth_id=auth_id, name=name, email=email, phone=phone, bio=bio, location=loc))
            print(f"[+] User profile created: {name}")
        else:
            print(f"[*] User profile exists: {name}")
    db.close()
    sys.path.remove(user_abs)

    for mod in list(sys.modules.keys()):
        if mod.startswith("app"):
            del sys.modules[mod]

# 3. Seed NGO Profiles
def seed_ngos(auth_map):
    ngo_abs = os.path.abspath('services/ngo-service')
    sys.path.insert(0, ngo_abs)
    from app.database.session import SessionLocal
    from app.repositories.ngo_repository import NGORepository
    from app.models.ngo import NGOProfile

    db = SessionLocal()
    repo = NGORepository(db)
    ngos = [
        (auth_map["contact@greenearth.org"], "GreenEarth Foundation", "NGO-REG-101", "Jane Green", "contact@greenearth.org", "+1-555-0201", "123 Eco Way", "Environmental restoration", "https://greenearth.org"),
        (auth_map["info@foodbank.org"], "Global FoodBank", "NGO-REG-102", "Mark Miller", "info@foodbank.org", "+1-555-0202", "456 Relief Blvd", "Food distribution drives", "https://foodbank.org")
    ]
    for auth_id, org_name, reg_num, contact_p, email, phone, addr, desc, web in ngos:
        existing = repo.get_profile_by_auth_id(auth_id)
        if not existing:
            p = NGOProfile(auth_id=auth_id, org_name=org_name, reg_number=reg_num, contact_person=contact_p, email=email, phone=phone, address=addr, description=desc, website=web, is_enabled=True)
            db.add(p)
            db.commit()
            print(f"[+] NGO profile created: {org_name}")
        else:
            print(f"[*] NGO profile exists: {org_name}")
    db.close()
    sys.path.remove(ngo_abs)

    for mod in list(sys.modules.keys()):
        if mod.startswith("app"):
            del sys.modules[mod]

# 4. Seed Posts with placehold.co images and capacity/registered counts
def seed_posts(auth_map):
    post_abs = os.path.abspath('services/post-service')
    sys.path.insert(0, post_abs)
    from app.database.session import SessionLocal
    from app.repositories.post_repository import PostRepository
    from app.models.post import CommunityPost, EventPost, VolunteerPost
    from app.schemas.post import CommunityPostCreate, EventPostCreate, VolunteerPostCreate

    db = SessionLocal()
    repo = PostRepository(db)
    categories = repo.list_categories()
    cat_map = {c.name: c.id for c in categories}
    env_cat_id = cat_map.get("Environmental Cleanup") or categories[0].id
    blood_cat_id = cat_map.get("Blood Donation Camp") or categories[0].id
    tree_cat_id = cat_map.get("Tree Plantation") or categories[0].id

    # Clean existing posts to refresh with capacity/signup metrics
    db.query(CommunityPost).delete()
    db.query(EventPost).delete()
    db.query(VolunteerPost).delete()
    db.commit()

    # Create 2 Community Posts
    repo.create_community_post(
        CommunityPostCreate(
            user_id=auth_map["john.doe@example.com"],
            user_name="John Doe",
            title="Community Tree & Neighborhood Cleanup",
            description="Join us this Saturday for a neighborhood cleanup and eco-friendly tree planting drive in the central park area.",
            category_id=env_cat_id,
            image_url="https://placehold.co/600x400/0284c7/ffffff?text=Tree+Planting+Drive",
            latitude=12.9716,
            longitude=77.5946
        ),
        category_name="Environmental Cleanup"
    )

    repo.create_community_post(
        CommunityPostCreate(
            user_id=auth_map["sarah.connor@example.com"],
            user_name="Sarah Connor",
            title="Blood Donation Registration Drive",
            description="Registering voluntary blood donors for the upcoming hospital emergency blood drive. Free health checkup included.",
            category_id=blood_cat_id,
            image_url="https://placehold.co/600x400/e11d48/ffffff?text=Blood+Donation+Camp",
            latitude=12.9352,
            longitude=77.6245
        ),
        category_name="Blood Donation Camp"
    )

    # Create 1 NGO Event Post with Max Capacity = 100 & Registered = 24
    repo.create_event_post(
        EventPostCreate(
            ngo_id=auth_map["contact@greenearth.org"],
            ngo_name="GreenEarth Foundation",
            title="Annual Tree Plantation & Eco Fair 2026",
            description="GreenEarth Foundation is hosting an interactive workshop on urban forestry and free sapling distribution.",
            category_id=tree_cat_id,
            date="2026-08-15",
            time="09:00 AM",
            venue="Central Eco Park, Hall B",
            max_participants=100,
            registered_count=24,
            image_url="https://placehold.co/600x400/4f46e5/ffffff?text=Urban+Forestry+Fair",
            latitude=12.9724,
            longitude=77.5952
        ),
        category_name="Tree Plantation"
    )

    # Create 1 NGO Volunteer Post with Needed = 10 & Registered/Signed Up = 3
    repo.create_volunteer_post(
        VolunteerPostCreate(
            ngo_id=auth_map["info@foodbank.org"],
            ngo_name="Global FoodBank",
            title="Weekend Community Meal Distribution Volunteers",
            description="Seeking enthusiastic volunteers to assist with meal packing and food distribution at local shelters.",
            num_volunteers=10,
            registered_count=3,
            skills_required="Meal Packing, Food Distribution, Logistics",
            date="2026-08-10",
            time="08:30 AM",
            location="Global FoodBank Shelter No. 4",
            image_url="https://placehold.co/600x400/059669/ffffff?text=Meal+Packing+Volunteers",
            latitude=12.9279,
            longitude=77.6271
        )
    )

    db.close()
    sys.path.remove(post_abs)

if __name__ == "__main__":
    print("==================================================")
    print("       Seeding Test Users, NGOs, and Posts        ")
    print("==================================================")
    am = seed_auth()
    seed_users(am)
    seed_ngos(am)
    seed_posts(am)
    print("==================================================")
    print("   Seeding Completed! Registered Counts Updated  ")
    print("==================================================")
