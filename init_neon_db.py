import os
import glob
import sys

def main():
    print("==================================================")
    print("      ServFolio Neon DB Table & Seeder Setup      ")
    print("==================================================")

    # 1. Remove all local SQLite .db files
    print("\n[*] Step 1: Cleaning local SQLite database files...")
    db_files = glob.glob('**/*.db', recursive=True)
    for db_f in db_files:
        try:
            os.remove(db_f)
            print(f"[+] Deleted local DB file: {db_f}")
        except Exception as e:
            print(f"[!] Warning: {e}")

    # 2. Create tables & seed data for each service
    services = [
        ('Auth Service', 'services/auth-service', 'app.models.user_auth'),
        ('User Service', 'services/user-service', 'app.models.user_profile'),
        ('NGO Service', 'services/ngo-service', 'app.models.ngo'),
        ('Admin Service', 'services/admin-service', 'app.models.admin'),
        ('Post Service', 'services/post-service', 'app.models.post')
    ]

    for name, rel_path, model_module in services:
        abs_p = os.path.abspath(rel_path)
        sys.path.insert(0, abs_p)
        try:
            # Import models & session
            __import__(model_module)
            from app.database.session import engine, Base, SessionLocal
            Base.metadata.create_all(bind=engine)
            print(f"[+] Created tables for {name} on Neon PostgreSQL!")

            # Seeding logic per service
            db = SessionLocal()
            if name == 'Auth Service':
                from app.repositories.auth_repository import AuthRepository
                from app.core.security import hash_password
                from app.models.user_auth import UserRole
                repo = AuthRepository(db)
                admin_email = "admin@servfolio.com"
                if not repo.get_by_email(admin_email):
                    repo.create(email=admin_email, hashed_password=hash_password("admin123"), role=UserRole.ADMIN)
                    print("    [+] Super Admin account seeded in Auth DB!")
                else:
                    print("    [+] Super Admin account already exists in Auth DB.")
            elif name == 'Admin Service':
                from app.repositories.admin_repository import AdminRepository
                repo = AdminRepository(db)
                admin_email = "admin@servfolio.com"
                if not repo.get_by_email(admin_email):
                    repo.create(auth_id="super-admin-auth-id", name="Super Admin", email=admin_email, role="SUPER_ADMIN")
                    print("    [+] Super Admin profile seeded in Admin DB!")
                else:
                    print("    [+] Super Admin profile already exists in Admin DB.")
            elif name == 'Post Service':
                from app.services.post_service import PostService
                post_service = PostService(db)
                post_service.seed_categories_if_empty()
                print("    [+] Post categories seeded in Post DB!")
            
            db.close()
        except Exception as e:
            print(f"[!] Error setting up {name}: {e}")
        finally:
            sys.path.remove(abs_p)

    print("\n==================================================")
    print("  Neon DB Setup Complete! All tables & seeds ready ")
    print("==================================================")

if __name__ == '__main__':
    main()
