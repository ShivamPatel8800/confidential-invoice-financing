Confidential Invoice Financing 🛡️
A Privacy-Preserving Supply Chain Finance Framework using Hyperledger Fabric & Zero-Knowledge Proofs

Hyperledger FabricCircomGoLicense

View Report · View Architecture · Run Project

📝 Abstract
Supply Chain Finance (SCF) is vital for SME liquidity, but traditional blockchain solutions expose sensitive commercial data. This project presents a confidential invoice financing framework that resolves the "Privacy Paradox." By integrating Hyperledger Fabric with ZK-SNARKs (Zero-Knowledge Proofs), the system allows financiers to verify invoice validity and prevent double financing without ever seeing the underlying financial data.

🎯 Key Features
🔐 Privacy-Preserving: utilizes ZK-SNARKs (Groth16) to prove invoice validity without revealing amounts or client identities.
🛡️ Fraud Prevention: Effectively mitigates double financing by maintaining a cryptographic commitment registry on the blockchain.
🏗️ Enterprise-Grade: Built on Hyperledger Fabric for permissioned access, high throughput, and identity management (MSP).
🔌 Hybrid Architecture: Off-chain proof generation ensures low gas costs and high efficiency, while on-chain logic guarantees immutability.
📸 Screenshots & Demo
Transaction Execution	Ledger State Verification
Transaction Output	Ledger State
Successful ZK proof submission and commit	Encrypted state stored on the ledger
🛠️ System Architecture
The system follows a Hybrid On-Chain/Off-Chain Architecture to balance computational efficiency with ledger immutability.

Privacy Layer: Generates ZK proofs locally using Circom and SnarkJS. Sensitive data never leaves the client.
Bridge Layer (Oracle): A Node.js service that verifies ZK proofs off-chain and provides digital attestations.
Ledger Layer: Hyperledger Fabric network running Go chaincode to manage state and enforce endorsement policies.
System Architecture

🚀 Getting Started
Follow these instructions to set up and run the project on a local Linux environment.

Prerequisites
OS: Ubuntu 20.04 / Kali Linux (or similar Debian-based).
Tools: Docker, Docker Compose, Go (v1.20+), Node.js (v18+), NPM.
1. Clone the Repository
git clone https://github.com/ShivamPatel8800/confidential-invoice-financing.gitcd confidential-invoice-financing
2. Install Hyperledger Fabric
The project requires the Fabric test-network. If you don't have it installed globally, run:

bash

# Download Fabric samples, binaries, and docker images
curl -sSL https://bit.ly/2ysbOFE | bash -s
Ensure the fabric-samples directory is accessible relative to the project path.

3. Install Dependencies
Install Node.js dependencies for the Client App and Oracle:

bash

cd client-app && npm install && cd ..
cd oracle-service && npm install && cd ..
Install Go dependencies for Chaincode:

bash

cd chaincode && go mod vendor && cd ..
4. Run the Project
We have provided an automated script to start the network, deploy chaincode, and run the services.

bash

chmod +x start_all.sh
./start_all.sh
5. Stop the Project
To clean up and stop the network:

bash

./stop_all.sh
💻 Tech Stack
Component
Technology
Description
Blockchain	Hyperledger Fabric	Permissioned DLT network
Smart Contract	Go	Chaincode logic for invoice validation
Cryptography	Circom & SnarkJS	ZK-SNARK circuit design & proof generation
Backend	Node.js	Oracle Service & Client SDK
Infrastructure	Docker	Containerization of network peers

📁 Project Structure
text

confidential-invoice-financing/
├── chaincode/              # Go chaincode (Smart Contract)
│   ├── scf_chaincode.go    # Main logic: SubmitInvoice, ApproveInvoice
│   └── vendor/             # Go dependencies
├── client-app/             # Node.js Client Application
│   ├── submit_invoice.js   # Main transaction script
│   ├── importAdmin.js      # Wallet setup utility
│   └── wallet/             # Stores user identities
├── oracle-service/         # Node.js Oracle
│   └── oracle.js           # Verification API
├── zk-circuits/            # Circom ZK Artifacts
│   ├── InvoiceFinancing.circom # Circuit source code
│   └── proof.json          # Generated proof (example)
├── start_all.sh            # Master start script
├── stop_all.sh             # Master stop script
└── README.md
📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

🙏 Acknowledgements
Hyperledger Foundation
Iden3 (Circom & SnarkJS)
Privacy and Scaling Explorations Team

Built with ❤️ by Shivam Patel
