import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import * as jose from "jose";
import styles from "./dashboard.module.css";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  
  if (!token) return null;
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "super_secret_key_123");
  const { payload } = await jose.jwtVerify(token, secret);
  
  // Fetch real-time user status from database to ensure payment approvals reflect instantly
  const user = await prisma.user.findUnique({
    where: { id: payload.userId as string },
    select: { isPaid: true }
  });
  
  const isPaid = user?.isPaid || false;

  // Ensure there are some dummy materials
  const materialCount = await prisma.material.count();
  if (materialCount === 0) {
    await prisma.material.createMany({
      data: [
        { title: "Complete SSC Math Notes", description: "Detailed handwritten notes for SSC CGL.", type: "PDF", url: "#" },
        { title: "UPSC History Lectures", description: "Full modern history coverage.", type: "VIDEO", url: "#" },
        { title: "English Grammar Rules", description: "All rules with examples.", type: "PDF", url: "#" },
        { title: "Reasoning Mock Test", description: "50 questions with solutions.", type: "ZIP", url: "#" },
      ]
    });
  }

  const materials = await prisma.material.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Study Materials</h1>
      </div>

      {!isPaid && (
        <div className="card glass-panel" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--secondary)' }}>
          <h3>⚠️ Premium Content Locked</h3>
          <p className="text-muted" style={{ marginBottom: '1rem' }}>
            You need to upgrade to premium to access and download study materials.
          </p>
          <Link href="/dashboard/payment" className="btn btn-primary" style={{ display: 'inline-flex' }}>
            Unlock Access for ₹50
          </Link>
        </div>
      )}

      <div className={styles.materialsGrid}>
        {materials.map(material => (
          <div key={material.id} className={`card glass-panel ${styles.materialCard}`}>
            <span className={styles.materialType}>{material.type}</span>
            <h3 className={styles.materialTitle}>{material.title}</h3>
            <p className={styles.materialDesc}>{material.description}</p>
            
            {!isPaid && (
              <div className={styles.lockedOverlay}>
                <span className={styles.lockIcon}>🔒</span>
                <span className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Locked</span>
              </div>
            )}
            
            {isPaid && (
              <a href={material.url} className="btn btn-outline" style={{ marginTop: 'auto' }}>
                {material.type === 'VIDEO' ? 'Watch Now' : 'Download'}
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
