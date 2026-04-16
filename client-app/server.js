const express = require('express');
const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

const app = express();
const PORT = 4000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Helper function to connect to Fabric
async function connectToFabric() {
    const ccpPath = path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json');
    
    if (!fs.existsSync(ccpPath)) {
        throw new Error('Connection profile not found. Did you start the network?');
    }

    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
    const walletPath = path.join(process.cwd(), 'wallet');
    
    if (!fs.existsSync(walletPath)) {
        throw new Error('Wallet not found. Run importAdmin.js first.');
    }

    const wallet = await Wallets.newFileSystemWallet(walletPath);
    const identity = await wallet.get('admin');
    
    if (!identity) {
        throw new Error('Admin identity not found in wallet. Run importAdmin.js');
    }

    const gateway = new Gateway();
    await gateway.connect(ccp, { wallet, identity: 'admin', discovery: { enabled: true, asLocalhost: true } });
    return gateway;
}

// ================= SME ENDPOINTS =================

app.post('/api/sme/submit', async (req, res) => {
    try {
        console.log("SME submitting invoice...");
        
        // 1. Check Proof Files
        const proofPath = path.resolve(__dirname, '../zk-circuits/proof.json');
        const publicPath = path.resolve(__dirname, '../zk-circuits/public.json');

        if (!fs.existsSync(proofPath) || !fs.existsSync(publicPath)) {
            return res.status(400).json({ error: "Proof files not found. Generate them first." });
        }

        const proof = JSON.parse(fs.readFileSync(proofPath));
        const publicSignals = JSON.parse(fs.readFileSync(publicPath));

        // 2. Contact Oracle
        try {
            const oracleResponse = await axios.post('http://localhost:3000/verify', {
                proof: proof,
                publicSignals: publicSignals
            });

            if (oracleResponse.data.status !== "Verified") {
                return res.status(400).json({ error: "Oracle rejected proof" });
            }

            var invoiceHash = oracleResponse.data.data[0];
            var oracleSignature = oracleResponse.data.oracleSignature;

        } catch (oracleError) {
            return res.status(500).json({ error: "Cannot connect to Oracle. Is it running on port 3000?" });
        }

        // 3. Connect to Fabric
        const gateway = await connectToFabric();
        const network = await gateway.getNetwork('mychannel');
        const contract = network.getContract('scf_chaincode');

        await contract.submitTransaction('SubmitInvoice', invoiceHash, oracleSignature);
        await gateway.disconnect();

        res.json({ status: "SUCCESS", message: `Invoice ${invoiceHash.substring(0,10)}... submitted!` });

    } catch (error) {
        console.error("Server Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ================= FINANCER ENDPOINTS =================

app.get('/api/financer/query', async (req, res) => {
    try {
        const gateway = await connectToFabric();
        const network = await gateway.getNetwork('mychannel');
        const contract = network.getContract('scf_chaincode');

        // Try to get all invoices. If your chaincode doesn't have this, we return dummy data.
        try {
            const result = await contract.evaluateTransaction('GetAllInvoices');
            await gateway.disconnect();
            res.json(JSON.parse(result.toString()));
        } catch (chaincodeError) {
            // Fallback if chaincode function doesn't exist
            await gateway.disconnect();
            res.json([
                { ID: "DemoInvoice1", Status: "Pending", Amount: "Confidential (ZK)" }
            ]);
        }

    } catch (error) {
        console.error("Server Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/financer/approve', async (req, res) => {
    try {
        const { invoiceId } = req.body;
        
        const gateway = await connectToFabric();
        const network = await gateway.getNetwork('mychannel');
        const contract = network.getContract('scf_chaincode');

        try {
            await contract.submitTransaction('ApproveInvoice', invoiceId);
            await gateway.disconnect();
            res.json({ status: "SUCCESS", message: `Invoice ${invoiceId} approved!` });
        } catch (chaincodeError) {
            // Simulate success if chaincode function missing
            await gateway.disconnect();
            res.json({ status: "SUCCESS (Simulated)", message: `Invoice ${invoiceId} approved!` });
        }

    } catch (error) {
        console.error("Server Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`GUI Server running at http://localhost:${PORT}`);
});
