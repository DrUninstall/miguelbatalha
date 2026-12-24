import Link from "next/link";
import { blogPosts } from "./blog/_data/posts";
import { education, experience, links } from "./_data/resume";
import site from "@/components/site/site.module.css";
import list from "@/components/site/list.module.css";
import { PlayFrame } from "@/components/work/play-frame";
import { ClipTiles } from "@/components/work/clip-tiles";
import { onHome } from "./work/effort-keeper/_data/clips";
import styles from "./page.module.css";

// The list holds six posts. Older posts live on /blog.
const FEATURED_POSTS = 6;

export default function Home() {
  return (
    <main className={`${site.page} ${site.wide}`}>
      <section className={styles.intro}>
        <h1 className={styles.say}>
          I lead product and strategy at{" "}
          <a href="https://www.kovaak.com" target="_blank" rel="noreferrer">
            KovaaK Games
          </a>
          .
        </h1>
        <p className={`${styles.say} ${styles.soft}`}>
          On the side I&apos;m building{" "}
          <Link href="/work/effort-keeper/">Effort Keeper</Link>{" "}
          and writing about how interfaces move.
        </p>
        <ul className={styles.links}>
          {links.map((link) => {
            const external = link.href.startsWith("http");
            return (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={`${styles.link} ${site.tap}`}
                  {...(external && { target: "_blank", rel: "noreferrer" })}
                >
                  {link.label}
                  {external && <span aria-hidden="true"> ↗</span>}
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.work} aria-labelledby="effort-keeper">
        <div className={styles.island}>
          <PlayFrame
            src="/work/effort-keeper/play/island/index.html"
            title="The island from Effort Keeper. Push it, or press a place to go closer."
            poster="/work/effort-keeper/play/island"
            first
          />
        </div>
        <div className={styles.about}>
          <div>
            <h2 id="effort-keeper" className={styles.heading}>
              <Link href="/work/effort-keeper/">Effort Keeper</Link>
            </h2>
            <p>
              You decide how much time something deserves, and it shows what&apos;s left today. Each
              thing you keep up with gets a place on the island. You can push it.
            </p>
          </div>
          <Link href="/work/effort-keeper/" className={`${list.more} ${site.tap}`}>
            See more of it <span aria-hidden="true">→</span>
          </Link>
        </div>
        <ClipTiles ids={onHome} row />
      </section>

      <section className={styles.writing} aria-labelledby="writing">
        <div className={styles.head}>
          <h2 id="writing" className={styles.heading}>
            Writing
          </h2>
          <Link href="/blog/" className={`${list.more} ${site.tap}`}>
            All writing <span aria-hidden="true">→</span>
          </Link>
        </div>
        <ul className={styles.posts}>
          {blogPosts.slice(0, FEATURED_POSTS).map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}/`} className={styles.post}>
                <h3 className={styles.title}>{post.title}</h3>
                <p>{post.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.record}>
        <div>
          <h2 className={styles.heading}>Experience</h2>
          <ul className={`${list.list} ${styles.rows}`}>
            {experience.map((job) => (
              <li key={`${job.role}-${job.years}`}>
                <details className={styles.job}>
                  <summary className={`${list.row} ${list.interactive}`}>
                    <span className={list.primary}>
                      {job.role}
                      <span className={list.secondary}>{job.company}</span>
                    </span>
                    <span className={list.meta}>
                      {job.years}
                      <Chevron />
                    </span>
                  </summary>
                  <ul className={styles.highlights}>
                    {job.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={styles.heading}>Education</h2>
          <ul className={`${list.list} ${styles.rows}`}>
            {education.map((item) => (
              <li key={item.degree} className={list.row}>
                <span className={list.primary}>
                  {item.degree}
                  <span className={list.secondary}>{item.school}</span>
                </span>
                <span className={list.meta}>{item.years}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function Chevron() {
  return (
    <svg className={styles.chevron} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path
        d="M2 3.5 5 6.5 8 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
