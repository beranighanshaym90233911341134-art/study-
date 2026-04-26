import { PrismaClient } from "@prisma/client";
import styles from "../admin.module.css";

const prisma = new PrismaClient();

export default async function AdminUsers() {
  const users = await prisma.user.findMany({
    where: { role: "USER" },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>User Management</h1>
      </div>

      <div className="card glass-panel">
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Joined</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.mobile || "-"}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`btn ${user.isPaid ? 'btn-primary' : 'btn-outline'}`} style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                      {user.isPaid ? "Premium" : "Free"}
                    </span>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
