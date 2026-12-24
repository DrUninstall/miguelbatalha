import type { Metadata } from "next";
import site from "@/components/site/site.module.css";
import { Buddies } from "@/components/work/buddies";
import { ClawTheme } from "@/components/work/claw-theme";
import { Clip } from "@/components/work/clip";
import { ClipIndex } from "@/components/work/clip-index";
import { PlayFrame } from "@/components/work/play-frame";
import { ClipTiles } from "@/components/work/clip-tiles";
import { Lights } from "@/components/work/lights";
import { share } from "@/lib/share";
import { clips, picked } from "./_data/clips";
import { decisions } from "./_data/decisions";
import { goal, trim, type Moment } from "./_data/moments";
import styles from "./page.module.css";

const description = "A quota tracker for intentional effort. Two working pieces, the main moments, and every clip.";

export const metadata: Metadata = {
  title: "Effort Keeper",
  description,
  ...share("/work/effort-keeper/", "Effort Keeper", description, "/og/effort-keeper.png"),
};

const PHONE = "880 / 1912";

function Figure({
  id,
  title,
  text,
  ratio,
  children,
}: Pick<Moment, "id" | "title" | "text"> & { ratio: string; children: React.ReactNode }) {
  return (
    <figure id={id} className={styles.figure}>
      <div className={styles.stage} style={{ aspectRatio: ratio }}>
        {children}
      </div>
      <figcaption>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text}>{text}</p>
      </figcaption>
    </figure>
  );
}

export default function EffortKeeperPage() {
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
            <dd>Everything. It&apos;s a solo project I&apos;ve been working on for over a year.</dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd>Next.js, TypeScript, Framer Motion, Capacitor for the phone apps</dd>
          </div>
          <div>
            <dt>See it</dt>
            <dd>
              <a href="https://effortkeeper.com" className={site.tap} target="_blank" rel="noreferrer">
                effortkeeper.com<span aria-hidden="true"> ↗</span>
              </a>
            </dd>
          </div>
        </dl>
      </header>

      <div className={styles.shelf}>
        <Buddies names={["tabby", "puppy", "bunny"]} />
        <div className={styles.lights}>
          <Lights />
        </div>
      </div>

      <div className={styles.trio}>
        <Figure
          id="hold-to-buy"
          title="Hold to buy"
          text="This one works too. Hold the key and the coins pour in. Let go early and they come back."
          ratio="390 / 672"
        >
          <PlayFrame
            src="/work/effort-keeper/play/shop/index.html"
            title="Hold to buy"
            poster="/work/effort-keeper/play/shop"
            again
            first
          />
        </Figure>
        {[goal, trim].map((moment) => (
          <Figure key={moment.id} {...moment} ratio={PHONE}>
            <Clip src={moment.src} poster={moment.poster} name={moment.title} label={moment.label} ratio={PHONE} />
          </Figure>
        ))}
      </div>

      <div className={styles.wide}>
        <Figure
          id="island"
          title="The island"
          text="A place for every Effort. Push it and it rocks in the water, or press a place to go closer."
          ratio="1080 / 600"
        >
          <PlayFrame
            src="/work/effort-keeper/play/island/index.html"
            title="The island"
            poster="/work/effort-keeper/play/island"
            phone
          />
        </Figure>
      </div>

      <section className={styles.decisions} aria-labelledby="decisions">
        <h2 id="decisions" className={styles.heading}>
          Three decisions
        </h2>
        <div className={styles.reasons}>
          {decisions.map(({ title, text }) => (
            <div key={title}>
              <h3 className={styles.reason}>{title}</h3>
              <p className={styles.text}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.rest} aria-labelledby="clips">
        <h2 id="clips" className={styles.heading}>
          More clips
        </h2>
        <p className={styles.lede}>Filmed in the real app, with made-up data.</p>
        <ClipTiles ids={picked} />
        <details className={styles.all}>
          <summary>All {clips.length} clips, by name</summary>
          <ClipIndex />
        </details>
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
          Keeper&apos;s own. The typeface, here and in the app, is Allo, by <Out href="https://joshpuckett.me">Josh Puckett</Out>.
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
