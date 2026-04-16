package main

import (
    "encoding/json"
    "fmt"

    "github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// SmartContract provides functions for managing the SCF process
type SmartContract struct {
    contractapi.Contract
}

// Invoice describes the basic data structure
type Invoice struct {
    InvoiceHash string `json:"invoiceHash"`
    Signature   string `json:"signature"`
    Status      string `json:"status"` // Added Status field
}

// SubmitInvoice adds a new invoice to the ledger
func (s *SmartContract) SubmitInvoice(ctx contractapi.TransactionContextInterface, invoiceHash string, signature string) error {
    exists, err := ctx.GetStub().GetState(invoiceHash)
    if err != nil {
        return fmt.Errorf("failed to read from world state: %v", err)
    }
    if exists != nil {
        return fmt.Errorf("invoice with hash %s already exists", invoiceHash)
    }

    // Create invoice with "Pending" status
    invoice := Invoice{
        InvoiceHash: invoiceHash,
        Signature:   signature,
        Status:      "Pending",
    }
    invoiceJSON, err := json.Marshal(invoice)
    if err != nil {
        return err
    }

    return ctx.GetStub().PutState(invoiceHash, invoiceJSON)
}

// ApproveInvoice updates the status of an invoice to "Approved"
func (s *SmartContract) ApproveInvoice(ctx contractapi.TransactionContextInterface, invoiceHash string) error {
    invoiceJSON, err := ctx.GetStub().GetState(invoiceHash)
    if err != nil {
        return fmt.Errorf("failed to read from world state: %v", err)
    }
    if invoiceJSON == nil {
        return fmt.Errorf("invoice with hash %s does not exist", invoiceHash)
    }

    var invoice Invoice
    err = json.Unmarshal(invoiceJSON, &invoice)
    if err != nil {
        return err
    }

    invoice.Status = "Approved"
    updatedInvoiceJSON, err := json.Marshal(invoice)
    if err != nil {
        return err
    }

    return ctx.GetStub().PutState(invoiceHash, updatedInvoiceJSON)
}

// GetAllInvoices returns all invoices found in world state
func (s *SmartContract) GetAllInvoices(ctx contractapi.TransactionContextInterface) ([]*Invoice, error) {
    resultsIterator, err := ctx.GetStub().GetStateByRange("", "")
    if err != nil {
        return nil, err
    }
    defer resultsIterator.Close()

    var invoices []*Invoice
    for resultsIterator.HasNext() {
        queryResponse, err := resultsIterator.Next()
        if err != nil {
            return nil, err
        }

        var invoice Invoice
        err = json.Unmarshal(queryResponse.Value, &invoice)
        if err != nil {
            return nil, err
        }
        invoices = append(invoices, &invoice)
    }

    return invoices, nil
}

func main() {
    chaincode, err := contractapi.NewChaincode(&SmartContract{})
    if err != nil {
        fmt.Printf("Error creating chaincode: %v", err)
        return
    }

    if err := chaincode.Start(); err != nil {
        fmt.Printf("Error starting chaincode: %v", err)
    }
}
