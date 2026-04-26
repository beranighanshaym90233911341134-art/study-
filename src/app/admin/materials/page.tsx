import { PrismaClient } from "@prisma/client";
import Link from "next/link";
import styles from "../admin.module.css";

const prisma = new PrismaClient();

export default async function AdminMaterials() {
  const materials = await prisma.material.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1>Manage Study Materials</h1>
        <Link href="/admin/materials/add" className="btn btn-primary">
          + Add Material
        </Link>
      </div>

      <div className="card glass-panel">
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>URL / Path</th>
                <th>Added On</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {materials.map(mat => (
                <tr key={mat.id}>
                  <td>{mat.title}</td>
                  <td><span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{mat.type}</span></td>
                  <td>{mat.url}</td>
                  <td>{new Date(mat.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Link href={`/admin/materials/edit/${mat.id}`} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Edit</Link>
                  </td>
                </tr>
              ))}
              {materials.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}>No materials found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
