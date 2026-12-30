"use client";

import {
  Combobox,
  type ComboboxProps,
} from "@/components/specimens/combobox/combobox";
import type { ComboboxStateId } from "@/content/states";
import { cities, filterCities } from "./search-cities";

const ignore = () => {};
const lisbon = cities.find(({ id }) => id === "lisbon-portugal") ?? null;

const example: ComboboxProps = {
  label: "City",
  helpText: "Where your team meets most often.",
  value: null,
  onChange: ignore,
  onSearch: ignore,
  options: [],
};

const longOptions = [
  "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch, Wales",
  "San Cristóbal de las Casas, Chiapas, Mexico",
  "Saint-Remy-en-Bouzemont-Saint-Genest-et-Isson, Marne, France",
].map((label, index) => ({ id: `long-${index}`, label }));

const specimens: Record<ComboboxStateId, ComboboxProps> = {
  default: example,
  hover: example,
  "focus-visible": example,
  filled: { ...example, value: lisbon },
  open: {
    ...example,
    value: lisbon,
    defaultText: "li",
    options: filterCities("li"),
    defaultOpen: true,
  },
  loading: {
    ...example,
    defaultText: "li",
    loading: true,
    loadingText: "Loading cities",
    defaultOpen: true,
  },
  empty: {
    ...example,
    defaultText: "Atlantis",
    emptyText: 'No cities match "Atlantis".',
    defaultOpen: true,
  },
  error: {
    ...example,
    defaultText: "li",
    errorText: "Could not load cities.",
    onRetry: ignore,
  },
  disabled: {
    ...example,
    helpText: "Only an admin can change this.",
    value: lisbon,
    disabled: true,
  },
  "long-content": {
    ...example,
    label: "City where your team meets in person most often during the year",
    value: longOptions[2] ?? null,
    options: longOptions,
    defaultOpen: true,
  },
};

const forced: Partial<Record<ComboboxStateId, string>> = {
  hover: "hover",
  "focus-visible": "focus-visible",
  open: "open",
  loading: "open",
  empty: "open",
  "long-content": "open",
};

export function ComboboxSpecimen({ state }: { state: ComboboxStateId }) {
  return <Combobox {...specimens[state]} data-force-state={forced[state]} />;
}
