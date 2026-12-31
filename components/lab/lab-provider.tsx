"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { ComponentId, StateId } from "@/content/states";
import { findFailures, type ContrastFailure } from "@/lib/contrast/check";
import { pairsByComponent } from "@/lib/contrast/pairs";
import { tokensToCss } from "@/lib/tokens/css";
import type { Tokens } from "@/lib/tokens/tokens";
import {
  defaultLabState,
  parseLabState,
  writeLabState,
  type LabState,
  type ThemeView,
} from "@/lib/url-state/url-state";
import { useMediaQuery } from "./use-media-query";

/** Long enough to skip most steps of a slider drag. */
const URL_DELAY_MS = 300;

type TokenState = {
  tokens: Tokens;
  setTokens: (tokens: Tokens) => void;
  failures: readonly ContrastFailure[];
};

type ViewState = {
  /** What the visitor picked, or null while they have not. */
  chosen: ThemeView | null;
  view: ThemeView;
  setView: (view: ThemeView) => void;
};

type ComponentState = {
  component: ComponentId;
  setComponent: (component: ComponentId) => void;
};

type HeldState = {
  /** The state the stage holds still, or null while the component is live. */
  held: StateId | null;
  setHeld: (state: StateId | null) => void;
};

const HeldContext = createContext<HeldState | null>(null);
const ComponentContext = createContext<ComponentState | null>(null);
const TokenContext = createContext<TokenState | null>(null);
const ViewContext = createContext<ViewState | null>(null);

let lastRead = { search: "", state: defaultLabState };

/** The same object for the same address, as useSyncExternalStore requires. */
function readUrl(): LabState {
  const { search } = window.location;
  if (search !== lastRead.search) {
    lastRead = { search, state: parseLabState(search) };
  }
  return lastRead.state;
}

const neverChanges = () => () => {};

/**
 * Starts from the address and keeps it up to date. The server cannot see the
 * address, so the first render uses the defaults to match the static HTML.
 */
function useLabState() {
  const fromUrl = useSyncExternalStore(
    neverChanges,
    readUrl,
    () => defaultLabState,
  );
  const [changed, setChanged] = useState<LabState | null>(null);

  useEffect(() => {
    // See restore-script.ts. The right view is on the page by now.
    delete document.documentElement.dataset.restoring;
  }, []);

  useEffect(() => {
    if (!changed) return;
    const timer = setTimeout(() => {
      const { pathname, search, hash } = window.location;
      const next = `${pathname}${writeLabState(changed, search)}${hash}`;
      // Replaces the entry, so Back still leaves the page. Passing the current
      // history state on keeps Next's own data and skips a router update.
      window.history.replaceState(window.history.state, "", next);
    }, URL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [changed]);

  const [change] = useState(
    () => (part: Partial<LabState>) =>
      setChanged((current) => ({ ...(current ?? readUrl()), ...part })),
  );
  return [changed ?? fromUrl, change] as const;
}

/**
 * Holds the visitor's choices. The page is passed in as children, so a token
 * change re-renders only what reads the context: the panel, the badges, and
 * the style element. Specimens react through CSS variables alone.
 */
export function LabProvider({ children }: { children: ReactNode }) {
  const [{ component, tokens, view: chosen, held }, change] = useLabState();
  const isNarrow = useMediaQuery("(max-width: 63.99rem)");

  const { accent, neutral } = tokens;
  const failures = useMemo(
    () => findFailures(pairsByComponent[component], { accent, neutral }),
    [component, accent, neutral],
  );
  const componentState = useMemo<ComponentState>(
    () => ({
      component,
      // The next component may not have the state that is held.
      setComponent: (next) => change({ component: next, held: null }),
    }),
    [component, change],
  );
  const heldState = useMemo<HeldState>(
    () => ({ held, setHeld: (next) => change({ held: next }) }),
    [held, change],
  );
  const tokenState = useMemo<TokenState>(
    () => ({ tokens, setTokens: (next) => change({ tokens: next }), failures }),
    [tokens, failures, change],
  );
  const viewState = useMemo<ViewState>(
    () => ({
      chosen,
      view: chosen ?? (isNarrow ? "light" : "both"),
      setView: (next) => change({ view: next }),
    }),
    [chosen, isNarrow, change],
  );

  return (
    <ComponentContext value={componentState}>
      <TokenContext value={tokenState}>
        <ViewContext value={viewState}>
          <HeldContext value={heldState}>
            <style dangerouslySetInnerHTML={{ __html: tokensToCss(tokens) }} />
            {children}
          </HeldContext>
        </ViewContext>
      </TokenContext>
    </ComponentContext>
  );
}

export function useComponent(): ComponentState {
  const state = useContext(ComponentContext);
  if (!state) throw new Error("useComponent needs a LabProvider above it.");
  return state;
}

export function useHeldState(): HeldState {
  const state = useContext(HeldContext);
  if (!state) throw new Error("useHeldState needs a LabProvider above it.");
  return state;
}

export function useTokens(): TokenState {
  const state = useContext(TokenContext);
  if (!state) throw new Error("useTokens needs a LabProvider above it.");
  return state;
}

export function useThemeView(): ViewState {
  const state = useContext(ViewContext);
  if (!state) throw new Error("useThemeView needs a LabProvider above it.");
  return state;
}
