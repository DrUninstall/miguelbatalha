import { clips } from "@/app/work/effort-keeper/_data/clips";
import { Clip } from "./clip";
import styles from "./clip-tiles.module.css";

/** Clips as whole phone screens. `row` keeps them on one line that scrolls sideways on a phone. */
export function ClipTiles({ ids, row }: { ids: string[]; row?: boolean }) {
  return (
    <ul className={`${styles.tiles} ${row ? styles.row : ""}`}>
      {ids.map((id) => {
        const clip = clips.find((c) => c.id === id);
        if (!clip) return null;
        const files = (type: string) =>
          Object.fromEntries(
            clip.themes.map((theme) => [theme, `/work/effort-keeper/clips/${id}-${theme}.${type}`])
          );
        return (
          <li key={id} className={styles.tile}>
            <Clip
              src={files("mp4")}
              poster={files("webp")}
              name={clip.title}
              label={`${clip.title}. ${clip.line}`}
              ratio="880 / 1912"
              compact
            />
            <h3 className={styles.title}>{clip.title}</h3>
            <p className={styles.line}>{clip.line}</p>
          </li>
        );
      })}
    </ul>
  );
}
