import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";

export function ClerkAppProvider({ children }: { children: ReactNode }) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
