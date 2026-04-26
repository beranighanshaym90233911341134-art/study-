import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import * as jose from "jose";
import styles from "../dashboard.module.css";

const prisma = new PrismaClient();

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  
  if (!token) return null;
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "super_secret_key_123");
  const { payload } = await jose.jwtVerify(token, secret);
  const userId = payload.userId as string;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { payments: true }
  });

  if (!user) return null;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Your Profile</h1>
      </div>

      <div className="card glass-panel" style={{ maxWidth: '600px', marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Account Details</h2>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Mobile:</strong> {user.mobile || 'Not provided'}</p>
        <p><strong>Status:</strong> {user.isPaid ? 'Premium Member 💎' : 'Free User'}</p>
      </div>

      <div className="card glass-panel" style={{ maxWidth: '600px' }}>
        <h2 style={{ marginBottom: '1rem' }}>Payment History</h2>
        {user.payments.length === 0 ? (
          <p className="text-muted">No payments found.</p>
        ) : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '0.5rem 0' }}>Date</th>
                <th style={{ padding: '0.5rem 0' }}>Amount</th>
                <th style={{ padding: '0.5rem 0' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {user.payments.map(payment => (
                <tr key={payment.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.5rem 0' }}>{new Date(payment.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '0.5rem 0' }}>₹{payment.amount}</td>
                  <td style={{ padding: '0.5rem 0', color: payment.status === 'SUCCESS' ? 'var(--success)' : 'inherit' }}>
                    {payment.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
