import { links } from "@/app/_data/resume";
import styles from "./site.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <p>© {new Date().getFullYear()} Miguel Batalha</p>
      <ul className={styles.footerLinks}>
        {links.map((link) => {
          const external = link.href.startsWith("http");
          return (
            <li key={link.label}>
              <a
                href={link.href}
                className={`${styles.navLink} ${styles.tap}`}
                {...(external && { target: "_blank", rel: "noreferrer" })}
              >
                {link.label}
                {external && <span aria-hidden="true"> ↗</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
