import Link from "next/link";
import styles from "./admin.module.css";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "../dashboard/LogoutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  
  if (!token) {
    redirect("/login");
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>StudyHub Admin</div>
        <nav className={styles.nav}>
          <Link href="/admin" className={styles.navLink}>📊 Dashboard</Link>
          <Link href="/admin/users" className={styles.navLink}>👥 Users</Link>
          <Link href="/admin/materials" className={styles.navLink}>📚 Materials</Link>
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
