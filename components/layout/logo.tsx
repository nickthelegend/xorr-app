'use client';

import Image from 'next/image';

export function Logo() {
  return (
    <div className="flex items-center justify-center">
      <Image
        src="/logo.png"
        alt="Logo"
        width={56}
        height={56}
        className="flex-shrink-0"
      />
    </div>
  );
}
