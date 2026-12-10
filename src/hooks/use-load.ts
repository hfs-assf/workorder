/**
 * Load data when a screen opens, and track loading / failed for you.
 *
 *   const { data, loading, failed, reload } = useLoad(fetchWorkOrders);
 *   const { data } = useLoad(() => fetchWorkOrder(id), [id]);   // reloads when `id` changes
 *
 * Pair it with <LoadView> to show skeletons → error with Retry → your content.
 */
import { useEffect, useState } from "react";

type Status = "loading" | "ready" | "error";

export function useLoad<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0); // +1 = load again

  useEffect(() => {
    let active = true; // ignore the result if the screen closed (or deps changed) before it arrived
    setStatus("loading");

    load()
      .then((result) => {
        if (!active) return;
        setData(result);
        setStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.log("[useLoad] failed:", error); // shows the real reason in the terminal
        setStatus("error");
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, ...deps]);

  return {
    data,
    loading: status === "loading",
    failed: status === "error",
    /** Load again, e.g. from a Retry button */
    reload: () => setAttempt((n) => n + 1),
  };
}
