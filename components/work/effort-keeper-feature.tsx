"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { clips } from "@/app/work/effort-keeper/_data/clips";
import { moments } from "@/app/work/effort-keeper/_data/moments";
import { Buddies } from "./buddies";
import { Clip } from "./clip";
import styles from "./effort-keeper-feature.module.css";

const order = [moments.goal, moments.trim, moments.name, moments.days, moments.buy, moments.island];
const page = "/work/effort-keeper/";

/** Effort Keeper on the home page: a list of moments, and one frame that shows the one you point at. */
export function EffortKeeperFeature() {
  const [shown, setShown] = useState(moments.goal.id);
  const wait = useRef(0);
  const moment = order.find((m) => m.id === shown) ?? moments.goal;

  // A short wait, so crossing the list on the way somewhere else loads nothing.
  const point = (id: string, ms: number) => {
    window.clearTimeout(wait.current);
    wait.current = window.setTimeout(() => setShown(id), ms);
  };

  return (
    <article className={styles.feature}>
      <div className={styles.words}>
        <h2 className={styles.name}>
          <Link href={page}>Effort Keeper</Link>
        </h2>
        <p className={styles.about}>
          A quota tracker for intentional effort. You decide how much time something deserves, and it
          shows what&apos;s left today.
        </p>
        <ul className={styles.moments} onPointerLeave={() => window.clearTimeout(wait.current)}>
          {order.map((m) => (
            <li key={m.id}>
              <Link
                href={`${page}#${m.id}`}
                className={styles.moment}
                data-shown={m.id === shown}
                onPointerEnter={(event) => event.pointerType === "mouse" && point(m.id, 90)}
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && point(m.id, 0)}
              >
                {m.title}
              </Link>
            </li>
          ))}
        </ul>
        <Link href={`${page}#clips`} className={styles.more}>
          All {clips.length} clips <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className={styles.stage}>
        <Buddies names={["puppy"]} className={styles.buddy} />
        <Clip
          key={moment.id}
          src={moment.src}
          poster={moment.poster}
          label={moment.label}
          ratio="1"
          position={moment.focus}
        />
      </div>
    </article>
  );
}
