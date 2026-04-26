"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PaymentActionButtons({ paymentId, userId }: { paymentId: string, userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAction = async (status: "SUCCESS" | "REJECTED") => {
    if (!confirm(`Are you sure you want to mark this payment as ${status}?`)) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, userId }),
      });

      if (!res.ok) throw new Error("Failed to update payment");

      router.refresh();
    } catch (err) {
      alert("Error updating payment");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      <button 
        onClick={() => handleAction("SUCCESS")} 
        disabled={loading}
        style={{ padding: '0.25rem 0.5rem', background: 'var(--success)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
      >
        Approve
      </button>
      <button 
        onClick={() => handleAction("REJECTED")} 
        disabled={loading}
        style={{ padding: '0.25rem 0.5rem', background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
      >
        Reject
      </button>
    </div>
  );
}
