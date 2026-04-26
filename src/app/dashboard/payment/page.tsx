"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../dashboard.module.css";

export default function PaymentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      if (!transactionId || transactionId.length < 8) {
        throw new Error("Please enter a valid Transaction ID / UTR number.");
      }

      const res = await fetch("/api/payment/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit payment details.");
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.paymentBox} style={{ marginTop: '4rem' }}>
        <div className="card glass-panel" style={{ border: '2px solid var(--success)' }}>
          <h2 style={{ color: 'var(--success)', fontSize: '3rem', marginBottom: '1rem' }}>✓</h2>
          <h2>Verification Pending!</h2>
          <p className="text-muted">We have received your payment request.</p>
          <p className="text-muted" style={{ marginTop: '1rem' }}>
            The admin will verify your Transaction ID and unlock your Premium Access shortly.
          </p>
          <button className="btn btn-outline" style={{ marginTop: '2rem' }} onClick={() => router.push("/dashboard")}>
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Unlock Premium Access</h1>
      </div>

      <div className={styles.paymentBox}>
        <div className="card glass-panel">
          <h2>Pay via PhonePe / GPay / Paytm</h2>
          <div className={styles.priceTag}>₹50</div>
          
          <div style={{ margin: '2rem 0', padding: '2rem', background: '#fff', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img 
                src="/my-qr.png.jpeg" 
                alt="Payment QR Code" 
                style={{ width: '250px', height: '250px', objectFit: 'contain', border: '2px dashed #cbd5e1', borderRadius: '8px', padding: '0.5rem' }} 
              />
            </div>
            <p style={{ marginTop: '1rem', color: '#334155', fontWeight: 'bold', fontSize: '1.2rem' }}>UPI ID: nikunj.chaudhari731@ybl</p>
          </div>

          <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
            Scan the QR code above or send exactly ₹50 to the UPI ID. Once paid, enter your 12-digit UTR / Transaction ID below.
          </p>

          {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', padding: '0.5rem', background: 'rgba(239,68,68,0.1)', borderRadius: '4px' }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, textAlign: 'left' }}>Transaction ID (UTR Number)</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. 312345678901"
              required 
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              style={{ marginBottom: '1.5rem' }}
            />

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', fontSize: '1.2rem', padding: '1rem' }}
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Payment Details"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
