import requests
import json
import sys

# Check if arguments are provided
if len(sys.argv) < 2:
    print("Usage: python3 test_oracle.py <path_to_zk_circuits>")
    sys.exit(1)

zk_path = sys.argv[1]

# Load files from the ZK folder
try:
    with open(f'{zk_path}/proof.json') as f:
        proof = json.load(f)
    with open(f'{zk_path}/public.json') as f:
        public = json.load(f)
except FileNotFoundError as e:
    print(f"Error: {e}")
    print("Make sure you generated proof.json and public.json first.")
    sys.exit(1)

# Send to Oracle
print("Sending request to Oracle at http://localhost:3000/verify ...")
try:
    response = requests.post('http://localhost:3000/verify', json={
        "proof": proof,
        "publicSignals": public
    })

    print("\n--- Oracle Response ---")
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {json.dumps(response.json(), indent=2)}")

except Exception as e:
    print(f"Error connecting to Oracle: {e}")
