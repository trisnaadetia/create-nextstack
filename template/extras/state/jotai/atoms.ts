import { atom } from "jotai";

/** A simple counter atom. Use with `useAtom(countAtom)` in a client component. */
export const countAtom = atom(0);

/** Derived read-only atom example. */
export const doubledCountAtom = atom((get) => get(countAtom) * 2);
