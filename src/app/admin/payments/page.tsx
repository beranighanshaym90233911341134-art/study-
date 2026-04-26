import { PrismaClient } from "@prisma/client";
import styles from "../admin.module.css";
import PaymentActionButtons from "./PaymentActionButtons";

const prisma = new PrismaClient();

export default async function AdminPayments() {
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        }
      }
    }
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Payment Verifications</h1>
      </div>

      <div className="card glass-panel">
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Transaction ID / UTR</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(payment => (
                <tr key={payment.id}>
                  <td>
                    <div>{payment.user.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{payment.user.email}</div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{payment.transactionId || "-"}</td>
                  <td>₹{payment.amount}</td>
                  <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`btn ${payment.status === 'SUCCESS' ? 'btn-primary' : payment.status === 'PENDING' ? 'btn-outline' : ''}`} 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', background: payment.status === 'REJECTED' ? 'var(--danger)' : '' }}>
                      {payment.status}
                    </span>
                  </td>
                  <td>
                    {payment.status === "PENDING" ? (
                      <PaymentActionButtons paymentId={payment.id} userId={payment.userId} />
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>No payments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
