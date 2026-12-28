"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";
import { applySkin, type Skin } from "@/lib/skin";
import { Glide } from "@/components/details";
import { growFrom, shrinkTo, stageBehind } from "@/components/details/motion";
import styles from "./TemplatePreview.module.css";

const widths = [
  { id: "desktop", label: "Desktop" },
  { id: "tablet", label: "Tablet" },
  { id: "phone", label: "Phone" },
] as const;

type WidthId = (typeof widths)[number]["id"];

// On a phone the preview opens in Phone view: a tiny laptop in a big grey box
// is no use on a small screen.
const PHONE_QUERY = "(max-width: 700px)";
const subscribePhone = (onChange: () => void) => {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const readPhone = () => window.matchMedia(PHONE_QUERY).matches;

const native = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 834, height: 1112 },
  phone: { width: 390, height: 844 },
} as const;

type TemplatePreviewProps = {
  src: string;
  title: string;
  fill?: boolean;
  /** Live re-skin applied inside the template iframe. */
  skin?: Skin;
};

export function TemplatePreview({
  src,
  title,
  fill,
  skin,
}: TemplatePreviewProps) {
  const onPhone = useSyncExternalStore(subscribePhone, readPhone, () => false);
  const [chosen, setWidth] = useState<WidthId | null>(null);
  const width: WidthId = chosen ?? (onPhone ? "phone" : "desktop");
  const [ready, setReady] = useState(false);
  const [full, setFull] = useState(false);
  const [fullReady, setFullReady] = useState(false);
  const [scale, setScale] = useState(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const fullFrameRef = useRef<HTMLIFrameElement>(null);
  const skinRef = useRef(skin);
  const closing = useRef(false);
  const unstage = useRef<(() => void) | null>(null);

  // Re-skin both frames whenever the skin changes; onLoad covers fresh frames.
  useEffect(() => {
    skinRef.current = skin;
    applySkin(frameRef.current?.contentDocument, skin);
    applySkin(fullFrameRef.current?.contentDocument, skin);
  }, [skin]);
  const size = native[width];

  useEffect(() => {
    setReady(false);
    const fallback = window.setTimeout(() => setReady(true), 800);
    return () => window.clearTimeout(fallback);
  }, [src, width]);

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;

    const update = () => {
      const next = Math.min(
        el.clientWidth / size.width,
        el.clientHeight / size.height,
      );
      setScale(Number.isFinite(next) && next > 0 ? next : 0);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [size.height, size.width, width]);

  useEffect(() => {
    if (!full) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    growFrom(dialog, screenRef.current);
    closing.current = false;
    const settle = stageBehind();
    unstage.current = settle;
    return settle;
  }, [full]);

  function openFull() {
    setFullReady(false);
    setFull(true);
  }

  async function closeFull() {
    if (closing.current) return;
    closing.current = true;
    unstage.current?.();
    await shrinkTo(dialogRef.current, screenRef.current);
    dialogRef.current?.close();
    setFull(false);
  }

  return (
    <div className={cx(styles.wrap, fill && styles.fill)}>
      <div className={styles.toolbar}>
        <div className={styles.devices} role="group" aria-label="Preview device">
          <Glide />
          {widths.map((option) => (
            <button
              key={option.id}
              type="button"
              className={cx(
                styles.widthBtn,
                width === option.id && styles.widthOn,
              )}
              aria-pressed={width === option.id}
              onClick={() => setWidth(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <button type="button" className={styles.fullBtn} onClick={openFull}>
          Full screen
        </button>
      </div>
      <div className={cx(styles.viewport, styles[width])}>
        <div className={styles.device}>
          <div className={styles.lid}>
            <span className={styles.camera} aria-hidden="true" />
            <span className={styles.island} aria-hidden="true" />
            <div className={styles.screen} ref={screenRef}>
              {!ready ? (
                <p className={styles.loading} aria-live="polite">
                  Loading preview
                </p>
              ) : null}
              <div
                className={styles.scaler}
                style={{
                  width: size.width,
                  height: size.height,
                  transform: `scale(${scale})`,
                }}
              >
                <iframe
                  key={`${src}-${width}`}
                  src={src}
                  title={`${title} live preview`}
                  className={styles.iframe}
                  width={size.width}
                  height={size.height}
                  ref={frameRef}
                  onLoad={(event) => {
                    applySkin(event.currentTarget.contentDocument, skinRef.current);
                    setReady(true);
                  }}
                />
              </div>
            </div>
            <span className={styles.home} aria-hidden="true" />
          </div>
          <div className={styles.hinge} aria-hidden="true" />
          <div className={styles.base} aria-hidden="true">
            <span className={styles.lip} />
          </div>
        </div>
      </div>

      {full ? (
        <dialog
          ref={dialogRef}
          className={styles.dialog}
          aria-label={`${title} full screen`}
          onClose={() => setFull(false)}
          onCancel={(event) => {
            event.preventDefault();
            closeFull();
          }}
        >
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            onClick={closeFull}
          >
            Close
          </button>
          {!fullReady ? (
            <p className={styles.fullLoading} aria-live="polite">
              Loading preview
            </p>
          ) : null}
          <iframe
            src={src}
            title={`${title} full screen`}
            className={styles.fullFrame}
            ref={fullFrameRef}
            onLoad={(event) => {
              applySkin(event.currentTarget.contentDocument, skinRef.current);
              setFullReady(true);
            }}
          />
        </dialog>
      ) : null}
    </div>
  );
}
