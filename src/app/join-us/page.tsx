import { Megaphone } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import styles from "./join-us.module.css";

export default function JoinUsPage() {
  return (
    <>
      <Header />
      <main className={styles.container}>
        <div className={styles.heroGraphic}>
          <div className={styles.megaphone}>
            <Megaphone size={84} color="#5d3085" strokeWidth={1.6} />
          </div>
          <h1 className={styles.ribbon}>JOIN US</h1>
        </div>

        <div className={styles.copyBlock}>
          <p>
            <span className={styles.dropCap}>We</span> believe in the
            possibilities and encourage the creativity of individuals providing
            a space to grow and develop themselves. As one of the prominent
            fashion retail brands in Bangladesh, we believe in creating platforms
            and engaging work culture, which is committed to the growth and
            development of professionally and personally. CYOS presents numerous
            opportunities in Fashion Designing, Fashion Marketing, Fashion
            Retailing, Fashion Merchandising, Sourcing, Supply Chain, Sales &amp;
            Distribution, Operation, Human Resource Management, Information
            technology, Finance &amp; Accounts, etc.
          </p>

          <p>
            We are looking for people with absolute determination who wish to
            make fashion their passion and create their diverse exposure with
            skill &amp; determination.
          </p>

          <p>
            Check our current vacancies. If you are interested to join as a
            Sailor Crew, send your resume @{" "}
            <a href="mailto:cyosstyle01@gmail.com" className={styles.emailLink}>
              cyosstyle01@gmail.com
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
