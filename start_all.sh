#!/bin/bash

# Define Project Paths
PROJECT_DIR=~/fabric-project
NETWORK_DIR=$PROJECT_DIR/fabric-samples/test-network
CLIENT_DIR=$PROJECT_DIR/client-app
ORACLE_DIR=$PROJECT_DIR/oracle-service

echo "🚀 Starting Privacy-Preserving SCF Project..."
echo "------------------------------------------------"

# 1. Clean and Start Fabric Network
echo ">> [1/5] Resetting and Starting Fabric Network..."
cd $NETWORK_DIR
./network.sh down > /dev/null 2>&1
docker volume prune -f > /dev/null 2>&1
./network.sh up createChannel > /dev/null 2>&1
./network.sh deployCC -ccn scf_chaincode -ccp ../../chaincode -ccl go > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo "❌ Error: Network failed to start."
    exit 1
fi
echo "✅ Network Running."

# 2. Setup Wallet
echo ">> [2/5] Configuring Wallet..."
cd $CLIENT_DIR
rm -rf wallet
mkdir wallet
node importAdmin.js > /dev/null 2>&1
echo "✅ Wallet Ready."

# 3. Kill any old processes (Clean Slate)
echo ">> [3/5] Cleaning old processes..."
pkill -f "node oracle.js"
pkill -f "node server.js"
sleep 2

# 4. Start Oracle Service (Background)
echo ">> [4/5] Starting Oracle Service..."
cd $ORACLE_DIR
nohup node oracle.js > $PROJECT_DIR/oracle.log 2>&1 &
echo "✅ Oracle Running (Port 3000)."

# 5. Run the Transaction (CLI Mode)
echo ">> [5/5] Submitting Transaction via CLI..."
cd $CLIENT_DIR
node submit_invoice.js
