import { useCallback, useEffect, useState } from "react";
import PatientLayout from "../layouts/PatientLayout";
import { useAuth } from "../context/AuthContext";
import { getMyBillingApi, processDemoPaymentApi } from "../services/api";

const formatTxStatus = (status) => {
  switch (status) {
    case "Successful":
      return "SUCCESS";
    case "Failed":
      return "FAILED";
    case "Cancelled":
      return "CANCELLED";
    case "Refunded":
      return "REFUNDED";
    default:
      return "PENDING";
  }
};

export default function PatientBillingPage() {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [checkoutBill, setCheckoutBill] = useState(null);
  const [processingOutcome, setProcessingOutcome] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const loadBilling = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyBillingApi();
      setBills(res.data?.bills || []);
      setPayments(res.data?.payments || []);
    } catch {
      setError("Failed to load billing & payment records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const handleOpenCheckout = (bill) => {
    setMsg("");
    setError("");
    setCheckoutBill(bill);
  };

  const handleCancelCheckout = () => {
    if (processingOutcome) return;
    setCheckoutBill(null);
    setMsg("Payment cancelled. Consultation bill remains Unpaid.");
  };

  const handleSimulateOutcome = async (outcome) => {
    if (!checkoutBill || processingOutcome) return;
    setProcessingOutcome(outcome);
    setMsg("");
    setError("");

    try {
      const res = await processDemoPaymentApi({
        billId: checkoutBill._id,
        outcome,
      });
      const result = res.data;
      setCheckoutBill(null);
      await loadBilling();

      if (result?.outcome === "SUCCESS") {
        setMsg(
          `Demo payment successful! Transaction ${
            result.payment?.transactionId || ""
          } confirmed.`
        );
        setSelectedReceipt({
          ...result.payment,
          billId: result.bill || checkoutBill,
        });
      } else {
        setError(
          res.message ||
            "Simulated payment failed. Consultation bill remains Unpaid."
        );
      }
    } catch (err) {
      setCheckoutBill(null);
      setError(
        err?.response?.data?.message ||
          "Unable to process demo payment. Please try again."
      );
    } finally {
      setProcessingOutcome("");
    }
  };

  return (
    <PatientLayout title="Billing & Payments">
      <div className="flex flex-col gap-6">
        <div className="rounded-lg bg-primary-container/60 border border-primary/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-label text-label-md text-primary">
            DEMO MODE – NO REAL MONEY INVOLVED
          </span>
          <span className="font-body text-label-md text-on-surface-variant">
            Simulated internal payments for SwiftMed consultation bills.
          </span>
        </div>

        {msg && (
          <div className="rounded-md bg-accent-container text-on-accent-container px-4 py-3 text-body-md">
            {msg}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Consultation Bills */}
          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-4">
            <h2 className="font-headline text-title-lg">Consultation Bills</h2>
            {loading ? (
              <p className="text-body-md text-on-surface-variant">
                Loading bills...
              </p>
            ) : bills.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No bills found.
              </p>
            ) : (
              bills.map((bill) => (
                <div
                  key={bill._id}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-mono text-mono-md text-primary">
                      {bill.billNumber}
                    </p>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {bill.hospitalId?.name || "Hospital"} &bull; Amount: &#8377;
                      {bill.totalAmount}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full font-label text-label-sm uppercase ${
                        bill.status === "Paid"
                          ? "bg-accent-container text-on-accent-container"
                          : bill.status === "Cancelled"
                          ? "bg-emergency-container text-on-emergency-container"
                          : bill.status === "Refunded"
                          ? "bg-warning-container text-on-warning-container"
                          : "bg-primary-container text-on-primary-container"
                      }`}
                    >
                      {bill.status}
                    </span>
                  </div>

                  {bill.status === "Unpaid" && (
                    <button
                      type="button"
                      onClick={() => handleOpenCheckout(bill)}
                      className="px-4 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
                    >
                      Pay Now (&#8377;{bill.totalAmount})
                    </button>
                  )}
                </div>
              ))
            )}
          </section>

          {/* Transaction History */}
          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-4">
            <h2 className="font-headline text-title-lg">Transaction History</h2>
            {loading ? (
              <p className="text-body-md text-on-surface-variant">
                Loading transactions...
              </p>
            ) : payments.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No payment transactions yet.
              </p>
            ) : (
              payments.map((pay) => {
                const txStatus = formatTxStatus(pay.status);
                const txId =
                  pay.transactionId ||
                  pay.razorpayPaymentId ||
                  pay.razorpayOrderId;
                const txDate = pay.paidAt || pay.createdAt;
                return (
                  <div
                    key={pay._id}
                    className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-mono-md text-on-surface">
                          {txId}
                        </p>
                        <p className="text-label-md text-on-surface-variant">
                          Bill: {pay.billId?.billNumber || "N/A"} &bull;{" "}
                          {pay.billId?.hospitalId?.name || "SwiftMed Partner Hospital"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            txStatus === "SUCCESS"
                              ? "bg-accent-container text-on-accent-container"
                              : txStatus === "FAILED" || txStatus === "CANCELLED"
                              ? "bg-emergency-container text-on-emergency-container"
                              : "bg-warning-container text-on-warning-container"
                          }`}
                        >
                          {txStatus}
                        </span>
                        {pay.status === "Successful" && pay.receiptNumber && (
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(pay)}
                            className="px-3 py-1 rounded-md border border-outline-variant text-primary font-label text-label-sm hover:bg-primary-container"
                          >
                            Receipt
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-label-md text-on-surface-variant">
                      <span>
                        Amount: &#8377;{pay.amount} ({pay.currency || "INR"}) &bull; Mode:{" "}
                        <strong className="text-on-surface">
                          {pay.paymentMode || "DEMO"}
                        </strong>
                      </span>
                      <span>
                        {txDate ? new Date(txDate).toLocaleString() : ""}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>

        {/* Printable Receipt */}
        {selectedReceipt && (
          <div className="bg-surface rounded-xl border border-primary p-6 shadow-md space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-outline-variant pb-3">
              <div>
                <h3 className="font-headline text-title-lg text-on-surface">
                  SwiftMed Digital Payment Receipt
                </h3>
                <p className="font-label text-label-sm text-primary">
                  DEMO MODE – NO REAL MONEY INVOLVED
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-md"
                >
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="px-3.5 py-1.5 rounded-md border border-outline-variant font-label text-label-md"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-md text-on-surface-variant">
              <p className="font-mono text-mono-md text-primary">
                Receipt #: {selectedReceipt.receiptNumber}
              </p>
              <p className="font-mono text-mono-md text-on-surface">
                Transaction ID:{" "}
                {selectedReceipt.transactionId ||
                  selectedReceipt.razorpayPaymentId ||
                  selectedReceipt.razorpayOrderId}
              </p>
              <p>
                Bill ID: {selectedReceipt.billId?.billNumber || "N/A"}
              </p>
              <p>
                Hospital:{" "}
                {selectedReceipt.billId?.hospitalId?.name || "SwiftMed Partner Hospital"}
              </p>
              <p>
                Patient: {user?.name} ({user?.email})
              </p>
              <p>
                Amount Paid: &#8377;{selectedReceipt.amount} (
                {selectedReceipt.currency || "INR"})
              </p>
              <p>
                Payment Mode: {selectedReceipt.paymentMode || "DEMO"} &bull; Status:{" "}
                {formatTxStatus(selectedReceipt.status)}
              </p>
              <p>
                Date:{" "}
                {selectedReceipt.paidAt
                  ? new Date(selectedReceipt.paidAt).toLocaleString()
                  : new Date().toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SwiftMed Demo Checkout Modal */}
      {checkoutBill && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-checkout-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-surface rounded-xl border border-outline-variant shadow-xl overflow-hidden">
            <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between">
              <div>
                <h3 id="demo-checkout-title" className="font-headline text-title-lg">
                  SwiftMed Demo Checkout
                </h3>
                <p className="text-label-sm text-on-primary/90">
                  DEMO MODE – NO REAL MONEY INVOLVED
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelCheckout}
                disabled={Boolean(processingOutcome)}
                aria-label="Close checkout"
                className="p-1 rounded hover:bg-surface/20"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 rounded-lg bg-warning-container/60 border border-warning/30 text-label-md text-on-surface text-center font-label">
                DEMO MODE – NO REAL MONEY INVOLVED
              </div>

              <div className="space-y-2 rounded-lg bg-surface-container-low border border-outline-variant p-4 text-body-md">
                <div className="flex justify-between gap-2">
                  <span className="text-on-surface-variant">Hospital</span>
                  <span className="font-label text-on-surface text-right">
                    {checkoutBill.hospitalId?.name || "SwiftMed Partner Hospital"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-on-surface-variant">Bill ID</span>
                  <span className="font-mono text-primary">
                    {checkoutBill.billNumber}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-on-surface-variant">Patient</span>
                  <span className="text-on-surface text-right">
                    {user?.name} ({user?.email})
                  </span>
                </div>
                <div className="border-t border-outline-variant pt-2 mt-2 flex justify-between items-center">
                  <span className="font-label text-label-lg text-on-surface">
                    Consultation Amount
                  </span>
                  <span className="font-headline text-headline-sm text-primary">
                    &#8377;{checkoutBill.totalAmount}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={Boolean(processingOutcome)}
                  onClick={() => handleSimulateOutcome("SUCCESS")}
                  className="w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg disabled:opacity-60"
                >
                  {processingOutcome === "SUCCESS"
                    ? "Processing Demo Payment..."
                    : "Simulate Successful Payment"}
                </button>
                <button
                  type="button"
                  disabled={Boolean(processingOutcome)}
                  onClick={() => handleSimulateOutcome("FAILED")}
                  className="w-full py-2.5 rounded-md border border-emergency text-emergency hover:bg-emergency-container/40 font-label text-label-md disabled:opacity-60"
                >
                  {processingOutcome === "FAILED"
                    ? "Recording Failed Payment..."
                    : "Simulate Failed Payment"}
                </button>
                <button
                  type="button"
                  disabled={Boolean(processingOutcome)}
                  onClick={handleCancelCheckout}
                  className="w-full py-2.5 rounded-md border border-outline-variant text-on-surface-variant hover:bg-surface-container-low font-label text-label-md disabled:opacity-60"
                >
                  Cancel Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PatientLayout>
  );
}
