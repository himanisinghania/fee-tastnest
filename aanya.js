

function calculateTotalFee(tuitionFee, libraryFee, examFee) {
    let totalFee = tuitionFee + libraryFee + examFee;
    return totalFee;
}

function checkPaymentStatus(paidAmount, totalFee) {
    if (paidAmount >= totalFee) {
        return "Payment Completed";
    } else {
        return "Payment Pending";
    }
}

// Sample data
let tuitionFee = 50000;
let libraryFee = 2000;
let examFee = 3000;

let total = calculateTotalFee(tuitionFee, libraryFee, examFee);

console.log("Total Fee:", total);
console.log("Status:", checkPaymentStatus(50000, total));