import styles from "./CRTOverlay.module.css";

/**
 * After the camera lands inside the monitor, the whole site keeps the feel
 * of being on that CRT: rounded dark tube corners, edge falloff, a faint
 * phosphor grille and scanlines. Purely decorative, pointer-events: none,
 * hidden while the 3D opening is on screen. Kept faint so text contrast holds.
 */
export function CRTOverlay() {
  return (
    <div className={styles.crt} aria-hidden="true">
      <i className={styles.lines} />
      <i className={styles.grille} />
      <i className={styles.vignette} />
      <i className={styles.tube} />
    </div>
  );
}
