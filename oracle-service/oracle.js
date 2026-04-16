const express = require('express');
const snarkjs = require('snarkjs');
const crypto = require('crypto');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
app.use(bodyParser.json());

// Load Verification Key once at startup
const vKey = JSON.parse(fs.readFileSync('verification_key.json'));

// A dummy private key to sign transactions (In production, use a secure Key Management System)
const ORACLE_PRIVATE_KEY = "oracle-secret-key-123";

// API Endpoint to Verify a ZK Proof
app.post('/verify', async (req, res) => {
    try {
        const { proof, publicSignals } = req.body;

        console.log("Received verification request...");

        // 1. Verify the Proof using snarkjs
        // We use the vKey we loaded and verify against the public signals
        const isValid = await snarkjs.groth16.verify(vKey, publicSignals, proof);

        if (!isValid) {
            return res.status(400).json({ error: "Invalid Proof" });
        }

        console.log("Proof is valid! Generating signature...");

        // 2. If valid, generate a signature
        // We sign the invoiceHash to link the signature to the specific invoice
        const invoiceHash = publicSignals[0]; // Assuming publicSignals[0] is the hash
        
        const signature = crypto
            .createHmac('sha256', ORACLE_PRIVATE_KEY)
            .update(invoiceHash)
            .digest('hex');

        // 3. Return success and the signature
        return res.json({
            status: "Verified",
            oracleSignature: signature,
            data: publicSignals
        });

    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: "Oracle is running" });
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Oracle Service running on port ${PORT}`);
});
