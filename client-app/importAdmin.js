const { Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function main() {
    try {
        // 1. Create a new wallet
        const walletPath = path.join(process.cwd(), 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        console.log(`Wallet path: ${walletPath}`);

        // 2. Path to the pre-generated Admin certificates in the test-network
        const mspPath = path.resolve(__dirname, '..', 'fabric-samples', 'test-network', 'organizations', 'peerOrganizations', 'org1.example.com', 'users', 'Admin@org1.example.com', 'msp');
        
        // 3. Read the Certificate
        const certPath = path.join(mspPath, 'signcerts', 'Admin@org1.example.com-cert.pem');
        const certificate = fs.readFileSync(certPath).toString();

        // 4. Read the Private Key
        // Note: The filename inside keystore varies, so we find it dynamically
        const keystorePath = path.join(mspPath, 'keystore');
        const keyFiles = fs.readdirSync(keystorePath);
        const privateKeyPath = path.join(keystorePath, keyFiles[0]);
        const privateKey = fs.readFileSync(privateKeyPath).toString();

        // 5. Create the Identity
        const identity = {
            credentials: {
                certificate: certificate,
                privateKey: privateKey,
            },
            mspId: 'Org1MSP',
            type: 'X.509',
        };

        // 6. Import into wallet
        await wallet.put('admin', identity);
        console.log('Successfully imported "admin" identity into the wallet');

    } catch (error) {
        console.error(`Failed to import admin: ${error}`);
        process.exit(1);
    }
}

main();
