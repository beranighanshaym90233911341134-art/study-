import { PrismaClient } from "@prisma/client";
import styles from "./admin.module.css";

const prisma = new PrismaClient();

export default async function AdminDashboard() {
  const totalUsers = await prisma.user.count({ where: { role: "USER" } });
  const paidUsers = await prisma.user.count({ where: { role: "USER", isPaid: true } });
  const totalMaterials = await prisma.material.count();
  
  const earnings = paidUsers * 50;

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Dashboard Overview</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <a href="/admin/payments" className="btn btn-outline">Verify Payments</a>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <h3>Total Users</h3>
          <div className={styles.statValue}>{totalUsers}</div>
        </div>
        <div className={styles.statCard}>
          <h3>Paid Members</h3>
          <div className={styles.statValue}>{paidUsers}</div>
        </div>
        <div className={styles.statCard}>
          <h3>Study Materials</h3>
          <div className={styles.statValue}>{totalMaterials}</div>
        </div>
        <div className={styles.statCard}>
          <h3>Total Earnings</h3>
          <div className={styles.statValue}>₹{earnings}</div>
        </div>
      </div>
    </div>
  );
}
