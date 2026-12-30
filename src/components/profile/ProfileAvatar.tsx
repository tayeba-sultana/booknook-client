"use client";

import { useState } from "react";
import { FaUser } from "react-icons/fa";

type ProfileAvatarProps = {
  src?: string | null;
  alt: string;
};

export default function ProfileAvatar({ src, alt }: ProfileAvatarProps) {
  const imageUrl = src?.trim() || "";
  const [failedUrl, setFailedUrl] = useState("");
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

  return (
    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-base-300 bg-primary/10 text-primary">
      {showImage ? (
        // Plain img supports Google and custom photo URLs without extra Next image config.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={alt}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        <FaUser className="h-10 w-10" aria-hidden="true" />
      )}
    </div>
  );
}
