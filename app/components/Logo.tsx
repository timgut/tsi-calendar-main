import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export function Logo({ className, width = 150, height = 50 }: LogoProps) {
  return (
    <Link href="/">
      <Image
        src="/logo.webp"
        alt="Logo"
        width={width}
        height={height}
        priority
        className={cn("object-contain", className)}
      />
    </Link>
  );
}
