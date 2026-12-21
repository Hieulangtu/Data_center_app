import { useRef, useState } from 'react';
import { PHOTOS } from '../../content/index.ts';
import styles from './Figures.module.css';

export function Photo({ id, caption }: { id: string; caption?: string }) {
  const p = PHOTOS[id];
  const dlg = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [tries, setTries] = useState(0);
  const [opened, setOpened] = useState(false);
  if (!p) return null;
  const base = import.meta.env.BASE_URL.replace(/\/$/, "") + p.file;
  // Thử lại có đổi tham số để tránh lỗi tạm thời (máy chủ dev khởi động lại, mạng chập chờn).
  const src = tries > 0 ? `${base}?r=${tries}` : base;
  const onErr = () => { if (tries < 2) window.setTimeout(() => setTries((n) => n + 1), 700 * (tries + 1)); else setFailed(true); };
  return (
    <figure className={styles.fig}>
      {failed ? (
        <div className={styles.imgFail} role="img" aria-label={p.alt}>
          <strong>Không tải được ảnh</strong>
          <span>{p.alt}. Kiểm tra tệp {p.file} trong thư mục public/photos, hoặc mở <a href={p.page} target="_blank" rel="noreferrer">trang gốc</a> để xem.</span>
          <button type="button" className="btn btn-ghost" onClick={() => { setFailed(false); setTries(0); }}>Tải lại ảnh</button>
        </div>
      ) : (
        <button type="button" className={styles.imgBtn} onClick={() => { setOpened(true); dlg.current?.showModal(); }} aria-label={`Phóng to ảnh: ${p.caption}`}>
          <img src={src} alt={p.alt} loading="lazy" decoding="async" className={styles.img} data-portrait={portrait || undefined} onError={onErr} onLoad={(e) => setPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth * 1.05)} />
          <span className={styles.zoom} aria-hidden="true">Phóng to</span>
        </button>
      )}
      <figcaption className={styles.cap}>
        <strong>{caption ?? p.caption}</strong>
        <span>{p.note}</span>
        <small>Ảnh: {p.author}, {p.license}. <a href={p.page} target="_blank" rel="noreferrer">Trang gốc trên Wikimedia Commons</a></small>
      </figcaption>
      <dialog ref={dlg} className={styles.dialog} onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        {opened && <img src={src} alt={p.alt} className={styles.big} />}
        <div className={styles.dlgBar}>
          <span>{p.caption}</span>
          <button type="button" className="btn btn-ghost" onClick={() => dlg.current?.close()}>Đóng</button>
        </div>
      </dialog>
    </figure>
  );
}

export function PhotoRow({ ids }: { ids: string[] }) {
  return <div className={styles.row}>{ids.map((id) => <Photo key={id} id={id} />)}</div>;
}
