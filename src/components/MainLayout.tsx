import type { FC, ReactNode } from "react";

export const MainLayout: FC<{ children: ReactNode }> = ({ children }) => (
  <main className="mx-auto w-full max-w-3xl px-4 pb-[calc(3rem+env(safe-area-inset-bottom))] pt-4 sm:px-6">
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
      {children}
    </div>
  </main>
);
