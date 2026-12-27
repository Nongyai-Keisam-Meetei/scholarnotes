import { Suspense, lazy, useEffect, useState, type ComponentProps } from 'react';
import type { UploadMaterialModal } from './UploadMaterialModal';

const load = () => import('./UploadMaterialModal');
const Modal = lazy(() => load().then((m) => ({ default: m.UploadMaterialModal })));

/** The upload form and camera are only needed once someone uploads, so they load separately. */
export function LazyUploadModal(props: ComponentProps<typeof UploadMaterialModal>) {
  const [used, setUsed] = useState(props.open);
  if (props.open && !used) setUsed(true);

  // Fetch it shortly after the page settles, so the first tap doesn't wait.
  useEffect(() => {
    const id = setTimeout(() => void load().catch(() => {}), 1500);
    return () => clearTimeout(id);
  }, []);

  // Stays mounted after the first use, so a half-filled form survives being closed.
  if (!used) return null;
  return (
    <Suspense fallback={null}>
      <Modal {...props} />
    </Suspense>
  );
}
