"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon } from "lucide-react";

interface PostPhotoProps {
  /** URL de la foto. Si no carga, se muestra el ícono del Figma */
  src: string;
}

export default function PostPhoto({ src }: PostPhotoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden bg-base-300">
      {failed ? (
        <ImageIcon className="size-6 text-base-content/70" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
