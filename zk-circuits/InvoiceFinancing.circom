pragma circom 2.0.0;

include "../circomlib/circuits/poseidon.circom";
include "../circomlib/circuits/comparators.circom";

template InvoiceFinancing() {
    // -------- PRIVATE INPUTS --------
    signal input invoiceAmount;
    signal input buyerCreditScore;
    signal input invoiceId;

    // -------- PUBLIC INPUTS --------
    signal input financingLimit;
    signal input minCreditScore;

    // -------- PUBLIC OUTPUT --------
    signal output invoiceHash;

    // -------- HASH --------
    component hash = Poseidon(3);
    hash.inputs[0] <== invoiceAmount;
    hash.inputs[1] <== buyerCreditScore;
    hash.inputs[2] <== invoiceId;
    invoiceHash <== hash.out;

    // -------- CONSTRAINTS --------

    // invoiceAmount > 0
    component gtZero = LessThan(32);
    gtZero.in[0] <== 0;
    gtZero.in[1] <== invoiceAmount;
    gtZero.out === 1;

    // invoiceAmount < financingLimit
    component ltLimit = LessThan(32);
    ltLimit.in[0] <== invoiceAmount;
    ltLimit.in[1] <== financingLimit;
    ltLimit.out === 1;

    // buyerCreditScore > minCreditScore
    component gtScore = LessThan(32);
    gtScore.in[0] <== minCreditScore;
    gtScore.in[1] <== buyerCreditScore;
    gtScore.out === 1;
}

component main = InvoiceFinancing();

