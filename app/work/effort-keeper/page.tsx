import type { Metadata } from "next";
import site from "@/components/site/site.module.css";
import { Buddies } from "@/components/work/buddies";
import { ClawTheme } from "@/components/work/claw-theme";
import { Clip } from "@/components/work/clip";
import { ClipIndex } from "@/components/work/clip-index";
import { PlayFrame } from "@/components/work/play-frame";
import { clips } from "./_data/clips";
import { moments, type Moment } from "./_data/moments";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Effort Keeper",
  description: "A quota tracker for intentional effort. The main moments, two of them working, and every clip.",
  alternates: { canonical: "/work/effort-keeper/" },
};

function Figure({ moment, children }: { moment: Moment; children?: React.ReactNode }) {
  return (
    <figure id={moment.id} className={styles.figure}>
      <div className={styles.stage} style={{ aspectRatio: moment.ratio }}>
        {children ?? (
          <Clip src={moment.src} poster={moment.poster} label={moment.label} ratio={moment.ratio} />
        )}
      </div>
      <figcaption>
        <h2 className={styles.title}>{moment.title}</h2>
        <p className={styles.text}>{moment.text}</p>
      </figcaption>
    </figure>
  );
}

export default function EffortKeeperPage() {
  const { goal, trim, name, days, buy, island } = moments;
  return (
    <main className={`${site.page} ${site.wide}`}>
      <ClawTheme />

      <header className={styles.intro}>
        <h1 className={styles.say}>Effort Keeper</h1>
        <p className={`${styles.say} ${styles.soft}`}>
          You decide how much time something deserves, log it as you go, and see what&apos;s left
          until the day&apos;s goal is met.
        </p>
        <dl className={styles.facts}>
          <div>
            <dt>My part</dt>
            <dd>
              <Gap>What you did yourself, who helped, and where AI came in</Gap>
            </dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd>Next.js, TypeScript, Framer Motion, Capacitor for the phone apps</dd>
          </div>
          <div>
            <dt>See it</dt>
            <dd>
              <a href="https://effortkeeper.com" target="_blank" rel="noreferrer">
                effortkeeper.com<span aria-hidden="true"> ↗</span>
              </a>
            </dd>
          </div>
        </dl>
      </header>

      <div className={styles.shelf}>
        <Buddies names={["tabby", "puppy", "bunny"]} />
        <p className={styles.hint}>Pick one up. The light switch at the top is theirs too.</p>
      </div>

      <div className={styles.pair}>
        <Figure moment={goal} />
        <Figure moment={trim} />
      </div>
      <div className={styles.trio}>
        <Figure moment={name} />
        <Figure moment={days} />
        <Figure moment={buy}>
          <PlayFrame src="/work/effort-keeper/play/shop/index.html" title="Hold to buy" again />
        </Figure>
      </div>
      <div className={styles.wide}>
        <Figure moment={island}>
          <PlayFrame src="/work/effort-keeper/play/island/index.html" title="The island" />
        </Figure>
      </div>

      <section className={styles.rest} aria-labelledby="clips">
        <h2 id="clips" className={styles.heading}>
          All {clips.length} clips
        </h2>
        <p className={styles.lede}>
          Filmed in the real app at 60 frames a second, with its own sounds and made-up data.
        </p>
        <ClipIndex />
      </section>

      <section className={styles.credits} aria-labelledby="credits">
        <h2 id="credits" className={styles.title}>
          Whose ideas I borrowed
        </h2>
        <p className={styles.text}>
          Controls with special moves come from{" "}
          <Out href="https://github.com/finktheartist/moveset-ui">Fink&apos;s Moveset UI</Out>. The
          thrown paint, the typo check and the menu that asks started from{" "}
          <Out href="https://www.familyui.com">Family</Out>. <Out href="https://design.zhazhalab.com">Zhazhalab</Out>{" "}
          and <Out href="https://feralui.dev">FeralUI</Out> were references for the toys. The buddies, the art and the code are Effort
          Keeper&apos;s own. The app&apos;s typeface is Allo, by <Out href="https://joshpuckett.me">Josh Puckett</Out>.
        </p>
      </section>
    </main>
  );
}

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

/** Something only Miguel can write. Remove each one before the page goes live. */
function Gap({ children }: { children: React.ReactNode }) {
  return <span className={styles.gap}>For you to write: {children}</span>;
}
