const buildPoseidon = require("circomlibjs").buildPoseidon;

async function main() {
    // Initialize Poseidon
    const poseidon = await buildPoseidon();

    // 1. Define your Invoice Data (Private Inputs)
    const invoiceAmount = 100000;
    const buyerCreditScore = 750;
    const invoiceId = 12345;

    // 2. Calculate the Hash
    // Note: The order MUST match the order in your Circom file!
    const inputs = [invoiceAmount, buyerCreditScore, invoiceId];
    const hash = poseidon(inputs);

    // 3. Output the result
    console.log("------------------------------------------------");
    console.log("CALCULATED HASH DATA FOR INPUT.JSON");
    console.log("------------------------------------------------");
    console.log("Invoice Amount:", invoiceAmount);
    console.log("Buyer Credit Score:", buyerCreditScore);
    console.log("Invoice ID:", invoiceId);
    console.log("");
    console.log("Copy this number into your input.json for 'invoiceHash':");
    console.log(poseidon.F.toString(hash));
}

main();
