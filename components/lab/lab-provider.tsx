"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ComponentId } from "@/content/states";
import { findFailures, type ContrastFailure } from "@/lib/contrast/check";
import { pairsByComponent } from "@/lib/contrast/pairs";
import { tokensToCss } from "@/lib/tokens/css";
import { defaultTokens, type Theme, type Tokens } from "@/lib/tokens/tokens";
import { useMediaQuery } from "./use-media-query";

export type ThemeView = Theme | "both";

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

const ComponentContext = createContext<ComponentState | null>(null);
const TokenContext = createContext<TokenState | null>(null);
const ViewContext = createContext<ViewState | null>(null);

/**
 * Holds the visitor's choices. The page is passed in as children, so a token
 * change re-renders only what reads the context: the panel, the badges, and
 * the style element. Specimens react through CSS variables alone.
 */
export function LabProvider({ children }: { children: ReactNode }) {
  const [component, setComponent] = useState<ComponentId>("combobox");
  const [tokens, setTokens] = useState(defaultTokens);
  const [chosen, setView] = useState<ThemeView | null>(null);
  const isNarrow = useMediaQuery("(max-width: 63.99rem)");

  const { accent, neutral } = tokens;
  const failures = useMemo(
    () => findFailures(pairsByComponent[component], { accent, neutral }),
    [component, accent, neutral],
  );
  const componentState = useMemo(
    () => ({ component, setComponent }),
    [component],
  );
  const tokenState = useMemo(
    () => ({ tokens, setTokens, failures }),
    [tokens, failures],
  );
  const viewState = useMemo(
    () => ({ chosen, view: chosen ?? (isNarrow ? "light" : "both"), setView }),
    [chosen, isNarrow],
  );

  return (
    <ComponentContext value={componentState}>
      <TokenContext value={tokenState}>
        <ViewContext value={viewState}>
          <style dangerouslySetInnerHTML={{ __html: tokensToCss(tokens) }} />
          {children}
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
