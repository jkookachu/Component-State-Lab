"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { ComponentId, StateId } from "@/content/states";
import { detectState } from "./detect-state";
import { useHeldState } from "./lab-provider";

type LiveState = {
  live: StateId;
  setLive: (state: StateId) => void;
  /** Handles are on the component, so it shows neither a live nor held state. */
  editing: boolean;
  setEditing: (editing: boolean) => void;
};

const LiveStateContext = createContext<LiveState | null>(null);

/**
 * Shared by the stage and the tiles below it. It changes with every move of
 * the pointer, so it stays apart from the choices in LabProvider.
 */
export function LiveStateProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<StateId>("default");
  const [editing, setEditing] = useState(false);
  const value = useMemo(
    () => ({ live, setLive, editing, setEditing }),
    [live, editing],
  );
  return <LiveStateContext value={value}>{children}</LiveStateContext>;
}

export function useLiveState(): LiveState {
  const state = useContext(LiveStateContext);
  if (!state) throw new Error("useLiveState needs a LiveStateProvider.");
  return state;
}

/** The state on the stage: held, live, or none while editing. */
export function useStageState(): StateId | null {
  const { live, editing } = useLiveState();
  const { held } = useHeldState();
  return editing ? null : (held ?? live);
}

const events = [
  "pointerover",
  "pointerout",
  "pointerdown",
  "pointerup",
  "focusin",
  "focusout",
  "keydown",
  "keyup",
  "input",
  "drop",
] as const;

/** Keeps the live state up to date with what happens inside `ref`. */
export function useDetectState(
  ref: RefObject<HTMLElement | null>,
  component: ComponentId,
) {
  const { setLive } = useLiveState();
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let frame = 0;
    // Waits a frame, so React and :hover have caught up with the event.
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setLive(detectState(root, component)),
      );
    };
    for (const event of events) root.addEventListener(event, read);
    // A press can end outside the component.
    window.addEventListener("pointerup", read);
    // Loading, results, and errors arrive with no event.
    const observer = new MutationObserver(read);
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
    });
    return () => {
      for (const event of events) root.removeEventListener(event, read);
      window.removeEventListener("pointerup", read);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref, component, setLive]);
}
