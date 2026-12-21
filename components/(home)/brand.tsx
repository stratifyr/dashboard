import Image from "next/image";

type BrandLogoProps = {
  priority?: boolean;
};

export function BrandLogo({ priority = false }: BrandLogoProps) {
  return (
    <>
      <Image
        src="/logodark.png"
        alt="Stratifyr"
        width={104}
        height={26}
        priority={priority}
        className="hidden h-6 w-auto dark:block"
      />
      <Image
        src="/logolight.png"
        alt="Stratifyr"
        width={104}
        height={26}
        priority={priority}
        className="block h-6 w-auto dark:hidden"
      />
    </>
  );
}
