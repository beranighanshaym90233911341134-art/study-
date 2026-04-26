import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <nav className={styles.navbar}>
        <div className={styles.logo}>
          <span className="gradient-text">StudyHub Pro</span>
        </div>
        <div className={styles.navLinks}>
          <Link href="/login" className="btn btn-outline">Login</Link>
          <Link href="/register" className="btn btn-primary">Sign Up</Link>
        </div>
      </nav>

      <main className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>
            Master Your Exams with <br />
            <span className="gradient-text">Premium Study Material</span>
          </h1>
          <p className={styles.subtitle}>
            Get access to exclusive PDF notes, video courses, mock tests, and more for just <b>₹50</b>.
            Join thousands of successful students today.
          </p>
          <div className={styles.actions}>
            <Link href="/register" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
              Unlock Access Now
            </Link>
          </div>
          
          <div className={styles.features}>
            <div className="card glass-panel">
              <h3>📚 1000+ PDFs</h3>
              <p>Download top-quality notes.</p>
            </div>
            <div className="card glass-panel">
              <h3>🎥 Video Lectures</h3>
              <p>Learn from expert teachers.</p>
            </div>
            <div className="card glass-panel">
              <h3>🔒 Secure Payment</h3>
              <p>Instant unlock after paying ₹50.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
