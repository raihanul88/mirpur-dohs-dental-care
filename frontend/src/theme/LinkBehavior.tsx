"use client";

import NextLink, { type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, Ref } from "react";

type Props = LinkProps & AnchorHTMLAttributes<HTMLAnchorElement> & { ref?: Ref<HTMLAnchorElement> };

/** Lets every MUI Button/Link with an `href` navigate client-side via next/link. */
export default function LinkBehavior({ href, ref, ...rest }: Props) {
  return <NextLink ref={ref} href={href} {...rest} />;
}
