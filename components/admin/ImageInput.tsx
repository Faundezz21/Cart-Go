'use client';

import { useState } from 'react';

// campo de imagen con vista previa
export default function ImageInput({ current }: { current: string }) {
  const [src, setSrc] = useState(current);
  return (
    <>
      <img className="img-preview" src={src} alt="" />
      <label>Subir imagen (JPG, PNG, WEBP · máx. 4 MB)
        <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) setSrc(URL.createObjectURL(f)); }} />
      </label>
    </>
  );
}
