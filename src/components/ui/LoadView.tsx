/**
 * Shows the right thing while data loads:
 *   loading → skeleton cards
 *   failed  → error message with a Retry button
 *   ready   → your content (children)
 *
 *   <LoadView loading={loading} failed={failed} onRetry={reload} errorTitle="Couldn't load work orders">
 *     …your list…
 *   </LoadView>
 */
import { ReactNode } from "react";

import { SkeletonCard } from "./Skeleton";
import { StateView } from "./StateView";

type Props = {
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  /** Shown when loading fails */
  errorTitle?: string;
  errorMessage?: string;
  /** How many skeleton cards to show while loading */
  skeletons?: number;
  children: ReactNode;
};

export function LoadView({
  loading,
  failed,
  onRetry,
  errorTitle = "Couldn't load this",
  errorMessage = "Check your connection and try again.",
  skeletons = 3,
  children,
}: Props) {
  if (loading) {
    return (
      <>
        {Array.from({ length: skeletons }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </>
    );
  }

  if (failed) {
    return (
      <StateView
        type="error"
        title={errorTitle}
        message={errorMessage}
        onRetry={onRetry}
      />
    );
  }

  return <>{children}</>;
}
