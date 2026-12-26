import { type FC, type ReactNode, useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const REVEAL_WIDTH_PX = 96;
const MIN_DELETE_TRIGGER_PX = 220;
const DELETE_TRIGGER_RATIO = 0.6;

type Props = {
  children: ReactNode;
  onDelete: () => void;
};

/**
 * Horizontal scroll-snap swipe row for mobile delete without confirmation dialogs.
 * - Casual swipe snaps and stops on the red trash button (`snap-always`) so the user can hesitate.
 * - Deep, intentional swipe past ~60% of row width deletes immediately.
 */
export const SwipeToDeleteRow: FC<Props> = ({ children, onDelete }) => {
  const { t } = useTranslation();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const deletedRef = useRef(false);
  const [isArmed, setIsArmed] = useState(false);

  const handleScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || deletedRef.current) return;
    const triggerPx = Math.max(
      MIN_DELETE_TRIGGER_PX,
      Math.round(el.clientWidth * DELETE_TRIGGER_RATIO),
    );
    const nextArmed = el.scrollLeft >= (REVEAL_WIDTH_PX + triggerPx) / 2;
    setIsArmed((prev) => (prev === nextArmed ? prev : nextArmed));

    if (el.scrollLeft >= triggerPx) {
      deletedRef.current = true;
      onDelete();
    }
  }, [onDelete]);

  const handleDeleteClick = useCallback(() => {
    if (deletedRef.current) return;
    deletedRef.current = true;
    onDelete();
  }, [onDelete]);

  return (
    <div
      ref={scrollerRef}
      onScroll={handleScroll}
      className="no-scrollbar flex w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl touch-auto"
    >
      <div className="w-full shrink-0 snap-start snap-always">{children}</div>
      <div className="flex w-24 shrink-0 snap-end snap-always items-stretch pl-2">
        <button
          type="button"
          onClick={handleDeleteClick}
          aria-label={t("timer.action.delete")}
          className={`flex w-full items-center justify-center rounded-2xl bg-error text-error-content transition-transform duration-150 active:opacity-80 ${
            isArmed ? "scale-105" : "scale-100"
          }`}
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-6 w-6 transition-transform duration-150 ${
              isArmed ? "scale-110" : "scale-100"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
      <div className="w-[65%] shrink-0 snap-end" aria-hidden="true" />
    </div>
  );
};
