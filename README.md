<div align="center">

```
███████╗ ██████╗███████╗
╚══███╔╝██╔════╝██╔════╝
  ███╔╝ ██║     █████╗  
 ███╔╝  ██║     ██╔══╝  
███████╗╚██████╗██║     
╚══════╝ ╚═════╝╚═╝     
```

# 🔐 Confidential Invoice Financing

**A Privacy-Preserving Framework for Supply Chain Finance**  
*Hyperledger Fabric × ZK-SNARKs*

[![Hyperledger Fabric](https://img.shields.io/badge/Hyperledger_Fabric-v2.5-2F3134?style=for-the-badge&logo=hyperledger&logoColor=white)](https://hyperledger-fabric.readthedocs.io)
[![Circom](https://img.shields.io/badge/Circom-ZK--Circuits-6A0DAD?style=for-the-badge)](https://docs.circom.io)
[![Go](https://img.shields.io/badge/Go-1.21+-00ADD8?style=for-the-badge&logo=go&logoColor=white)](https://go.dev)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)

</div>

---

## 📝 Abstract

Supply Chain Finance (SCF) is a critical financial tool, yet traditional implementations suffer from a fundamental dilemma: **trust vs. privacy**. To secure financing, suppliers must expose sensitive invoice data to banks — risking data leakage and competitive disadvantage.

This project implements a **novel hybrid framework** that integrates **Zero-Knowledge Succinct Non-Interactive Arguments of Knowledge (ZK-SNARKs)** into a Hyperledger Fabric permissioned network.

> **💡 Core Innovation:** A supplier can *prove* the validity of an invoice — *"This invoice is signed by the Buyer"* and *"The amount is within the credit limit"* — **without revealing** the invoice amount, buyer identity, or the supplier's total debt to the network.

---

## 🚀 Key Research Contributions

| # | Contribution | Description |
|---|---|---|
| 1 | 🏛️ **Privacy-Preserving Architecture** | First-of-its-kind ZK-SNARK integration into Hyperledger Fabric — on-chain verification of off-chain private data |
| 2 | 🛡️ **Fraud Mitigation** | Cryptographic prevention of *double-financing* attacks via invoice uniqueness commitments without revealing content |
| 3 | ⚡ **Efficient On-Chain Verification** | Constant-time `O(1)` proof verification optimized for enterprise-grade throughput |
| 4 | 🔏 **Data Minimization** | Participants exchange only cryptographic proofs — GDPR/regulatory compliant by design |

---

## 🏗️ System Architecture

The system follows a **hybrid architecture** — heavy cryptographic computation happens *off-chain*; lightweight verification happens *on-chain*.

```
┌─────────────────────────────────────────────────────────────────┐
│                        SUPPLIER                                 │
│   Private Invoice Data → [ZK Circuit] → Proof π + Public Hash  │
└───────────────────────────────┬─────────────────────────────────┘
                                │  proof + public inputs
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENT APPLICATION                         │
│              (Node.js — assembles & submits transaction)        │
└───────────────────────────────┬─────────────────────────────────┘
                                │  signed transaction
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                  HYPERLEDGER FABRIC NETWORK                     │
│  ┌─────────────────────┐     ┌──────────────────────────────┐  │
│  │   Chaincode (Go)    │◄────│     Oracle Service           │  │
│  │  verifyProof(π)     │     │  (bridges external credit)   │  │
│  └──────────┬──────────┘     └──────────────────────────────┘  │
│             │ valid?                                            │
│             ▼                                                   │
│      ✅ Update Ledger State                                     │
└─────────────────────────────────────────────────────────────────┘
```

**Workflow:**
1. **Supplier** generates a ZK-Proof using private invoice data
2. **Client App** submits the transaction to the Hyperledger Fabric Network
3. **Chaincode** (Smart Contract) verifies the proof mathematically
4. **Oracle Service** bridges external credit data securely
5. **Ledger state** is updated only if the proof is valid

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| ⛓️ **Blockchain** | Hyperledger Fabric v2.5 | Permissioned distributed ledger network |
| 📜 **Smart Contract** | Go (Golang) | Chaincode logic for proof verification |
| 🔮 **ZK Circuits** | Circom & SnarkJS | Arithmetic circuit design and compilation |
| 🔐 **Cryptography** | ZoKrates / Groth16 | ZK-SNARK proving system |
| 🌐 **Backend** | Node.js (Express) | API server and client application logic |
| 🐳 **Infrastructure** | Docker & Docker Compose | Containerization of network peers and services |

---

## 📂 Project Structure

```
confidential-invoice-financing/
│
├── 📂 zk-circuits/             # Circom files for Zero-Knowledge circuits
│   ├── invoice.circom          # Main invoice validity circuit
│   └── build/                  # Compiled R1CS, WASM, proving/verifying keys
│
├── 📂 chaincode/               # Go chaincode (Smart Contract) for Fabric
│   ├── invoice_contract.go     # Core proof verification logic
│   └── go.mod
│
├── 📂 client-app/              # Node.js application to interact with the network
│   ├── prover.js               # ZK proof generation using SnarkJS
│   └── submit.js               # Transaction submission to Fabric
│
├── 📂 api-server/              # REST API wrapper for the client
│   └── server.js
│
├── 📂 oracle-service/          # Service to bridge off-chain data to the ledger
│   └── oracle.js
│
├── 📂 fabric-samples/          # Hyperledger Fabric test network
│
├── 📜 bootstrap.sh             # Script to install dependencies & binaries
└── 📜 start_all.sh             # Master script to run the entire project
```

---

## ⚡ Getting Started

> Tested on **Ubuntu** / **Kali Linux**.

### Prerequisites

Ensure the following are installed before proceeding:

- 🐳 **Docker** & **Docker Compose**
- 🐹 **Go** v1.21+
- 🟩 **Node.js** v18+ & **NPM**
- 🐍 **Python** v3+

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/confidential-invoice-financing.git
cd confidential-invoice-financing
```

**2. Run the bootstrap script**

Installs Circom, SnarkJS, and downloads Hyperledger Fabric binaries.

```bash
chmod +x bootstrap.sh
./bootstrap.sh
```

**3. Configure paths (if needed)**

The `start_all.sh` script uses relative paths by default. Adjust if your environment differs.

### Usage

Start the entire network, deploy the chaincode, and run a test transaction:

```bash
chmod +x start_all.sh
./start_all.sh
```

<details>
<summary>🖱️ <strong>Click to view expected output</strong></summary>

```
[*] Starting Hyperledger Fabric network...
[✓] Peers and orderer up
[*] Deploying chaincode...
[✓] Chaincode committed on channel: mychannel
[*] Generating ZK proof for test invoice...
[✓] Proof generated in 2.48s
[*] Submitting financing request...
[✓] Transaction validated — Invoice hash committed to ledger
[✓] Financing approved. No private data exposed.
```

</details>

---

## 🔬 Mathematical Formulation

The project's core relies on a ZK-Circuit satisfying specific cryptographic constraints.

### The Proving Function

$$\mathcal{C}(x, w) \rightarrow \{0, 1\}$$

| Variable | Type | Contents |
|----------|------|----------|
| `x` | **Public Inputs** | Invoice Hash, Credit Limit |
| `w` | **Private Witness** | Invoice Amount, Buyer Signature, Secret Salt |

### Circuit Constraints

```
1. Integrity:   H(Amount, Salt) = InvoiceHash
2. Validity:    0 < Amount ≤ CreditLimit
3. Ownership:   VerifySig(BuyerPubKey, InvoiceData) = True
```

If all constraints are satisfied, a proof `π` is generated and verified on-chain — with **zero knowledge** of the private witness.

---

## 📊 Results & Performance

> Benchmarks run on a circuit with **~5,000 constraints** on a standard developer laptop.

| Operation | Avg. Time | Complexity | Notes |
|-----------|-----------|------------|-------|
| ⚙️ **Proof Generation** | ~2.5s | `O(n)` — linear to constraints | Off-chain, supplier-side |
| ✅ **Proof Verification** | ~20ms | `O(1)` — constant time | On-chain, chaincode |
| 🔁 **Transaction Throughput** | 150 TPS | Network-bound | Dependent on Fabric config |

> **Key takeaway:** Verification is constant-time regardless of circuit complexity — making this architecture viable for enterprise-scale consensus.

---

## 🔮 Future Scope

- 📱 **Mobile Integration** — React Native app for supplier-side proof generation
- 🔗 **Recursive Proofs** — Nova/PLONK for aggregated, batched proof verification
- 🌉 **Interoperability** — Bridging with EVM-compatible chains for cross-network settlement
- 🔮 **Decentralized Oracles** — Chainlink integration for tamper-proof external data feeds

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ for the **Future of Finance**

*Proving everything. Revealing nothing.*

</div>
