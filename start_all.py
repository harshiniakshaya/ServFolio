import subprocess
import sys
import os
import time

services = [
    ("Auth Service", "services/auth-service", "main.py"),
    ("User Service", "services/user-service", "main.py"),
    ("NGO Service", "services/ngo-service", "main.py"),
    ("Admin Service", "services/admin-service", "main.py"),
    ("Post Service", "services/post-service", "main.py"),
    ("API Gateway", "gateway", "main.py"),
]

def run():
    processes = []
    print("==================================================")
    print("            Launching ServFolio Services          ")
    print("==================================================")
    
    python_exe = sys.executable

    for name, path, script in services:
        abs_path = os.path.abspath(path)
        print(f"[*] Starting {name} in {abs_path}...")
        proc = subprocess.Popen(
            [python_exe, script],
            cwd=abs_path
        )
        processes.append((name, proc))
        time.sleep(1)

    print("\n[*] All backend services are running:")
    print("    - Gateway:       http://127.0.0.1:8000")
    print("    - Auth Service:  http://127.0.0.1:8001")
    print("    - User Service:  http://127.0.0.1:8002")
    print("    - NGO Service:   http://127.0.0.1:8003")
    print("    - Admin Service: http://127.0.0.1:8004")
    print("    - Post Service:  http://127.0.0.1:8005")

    print("\nPress Ctrl+C to terminate all services.\n")

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[*] Shutting down all services...")
        for name, proc in processes:
            proc.terminate()
        print("[*] All services terminated.")

if __name__ == "__main__":
    run()
