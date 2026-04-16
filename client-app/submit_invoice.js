const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const axios = require('axios');
const fs = require('fs');

async function main() {
    try {
        // 1. LOAD PROOF FILES
        const proofPath = path.resolve(__dirname, '../zk-circuits/proof.json');
        const publicPath = path.resolve(__dirname, '../zk-circuits/public.json');
        
        const proof = JSON.parse(fs.readFileSync(proofPath));
        const publicSignals = JSON.parse(fs.readFileSync(publicPath));

        console.log("1. Loaded ZK Proof files.");

        // 2. CALL ORACLE TO VERIFY & SIGN
        console.log("2. Contacting Oracle...");
        const oracleResponse = await axios.post('http://localhost:3000/verify', {
            proof: proof,
            publicSignals: publicSignals
        });

        if (oracleResponse.data.status !== "Verified") {
            throw new Error("Oracle rejected the proof!");
        }

        const oracleSignature = oracleResponse.data.oracleSignature;
        const invoiceHash = oracleResponse.data.data[0]; 

        console.log("   Oracle Verified! Signature:", oracleSignature);

        // 3. CONNECT TO FABRIC NETWORK
        console.log("3. Connecting to Fabric...");
        
        // Path to the connection profile
        const ccpPath = path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json');
        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

        // Path to the wallet
        const walletPath = path.join(process.cwd(), 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);

        // DEBUG: List all identities in the wallet
        console.log("   Checking wallet contents at:", walletPath);
        const identities = await wallet.list();
        console.log("   Found identities:", identities);

        // *** UPDATED USER NAME ***
        const userId = 'admin';  
        
        // Check if user identity exists
        const identity = await wallet.get(userId);
        if (!identity) {
            console.log(`Error: An identity for "${userId}" does not exist in the wallet.`);
            console.log("Available identities are:", identities);
            return;
        }

        console.log(`4. Found identity: ${userId}. Connecting to Gateway...`);

        // Connect to the gateway
        const gateway = new Gateway();
        await gateway.connect(ccp, { 
            wallet, 
            identity: userId, 
            discovery: { enabled: true, asLocalhost: true } 
        });

        // Get the network (channel) and contract
        const network = await gateway.getNetwork('mychannel');
        
        // CHECKPOINT: Chaincode Name
        // The name here 'scf_chaincode' must match the name used during deployment
        const contract = network.getContract('scf_chaincode'); 

        console.log("5. Submitting Transaction to Blockchain...");

        // 6. SUBMIT TRANSACTION
        await contract.submitTransaction('SubmitInvoice', invoiceHash, oracleSignature);

        console.log('*** SUCCESS: Transaction has been submitted!');

        // Disconnect
        await gateway.disconnect();

    } catch (error) {
        console.error(`Failed to submit transaction: ${error}`);
        process.exit(1);
    }
}

main();
