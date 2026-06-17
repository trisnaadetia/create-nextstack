import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <h1 className={styles.title}>
          Welcome to <span className={styles.accent}>create-nextstack</span>
        </h1>
        <p>
          Get started by editing{" "}
          <code className={styles.code}>src/app/page.tsx</code>.
        </p>
      </div>
    </main>
  );
}
