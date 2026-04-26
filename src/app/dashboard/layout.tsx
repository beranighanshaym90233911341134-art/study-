import Link from "next/link";
import styles from "./dashboard.module.css";
import { cookies } from "next/headers";
import * as jose from "jose";
import { redirect } from "next/navigation";
import LogoutButton from "./LogoutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  
  if (!token) {
    redirect("/login");
  }

  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "super_secret_key_123");
  const { payload } = await jose.jwtVerify(token, secret);
  const isPaid = payload.isPaid as boolean;

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>StudyHub Pro</div>
        <nav className={styles.nav}>
          <Link href="/dashboard" className={styles.navLink}>📚 Materials</Link>
          <Link href="/dashboard/profile" className={styles.navLink}>👤 Profile</Link>
          {!isPaid && (
            <Link href="/dashboard/payment" className={`${styles.navLink} ${styles.premiumLink}`}>
              💎 Unlock Premium
            </Link>
          )}
        </nav>
        <div className={styles.sidebarFooter}>
          <LogoutButton />
        </div>
      </aside>
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
