import type { FC, ReactNode } from "react";

export const MainLayout: FC<{ children: ReactNode }> = ({ children }) => (
  <main className="mx-auto w-full max-w-3xl px-3 pb-10 pt-2 sm:px-4">
    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3">
      {children}
    </div>
  </main>
);
