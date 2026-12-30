"use client";

import { useRef, useState } from "react";
import {
  Combobox,
  type ComboboxOption,
} from "@/components/specimens/combobox/combobox";
import { searchCities, type SearchOutcome } from "./search-cities";
import { Segmented } from "./segmented";
import { TryIt } from "./try-it";
import styles from "./try-it.module.css";

const outcomes: ReadonlyArray<{ value: SearchOutcome; label: string }> = [
  { value: "finds", label: "Works" },
  { value: "empty", label: "Finds nothing" },
  { value: "fails", label: "Fails" },
];

const captions: Record<SearchOutcome, string> = {
  finds:
    "Open the list or type a city. Arrow keys, Enter, and Escape all work.",
  empty: "Open the list or type a city. The search comes back empty.",
  fails:
    "Open the list or type a city. The search fails, then Try again works.",
};

export function TryCombobox() {
  const [city, setCity] = useState<ComboboxOption | null>(null);
  const [options, setOptions] = useState<readonly ComboboxOption[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<SearchOutcome>("finds");
  const latestRequest = useRef(0);

  async function search(nextText: string, nextOutcome: SearchOutcome) {
    latestRequest.current += 1;
    const request = latestRequest.current;
    // Earlier options stay up while new ones load, so the list does not blink.
    setText(nextText);
    setStatus("loading");
    try {
      const found = await searchCities(nextText, nextOutcome);
      // Someone who types quickly has moved on. Drop the old answer.
      if (request !== latestRequest.current) return;
      setOptions(found);
      setStatus("idle");
    } catch {
      if (request !== latestRequest.current) return;
      setOptions([]);
      setStatus("failed");
    }
  }

  return (
    <TryIt
      caption={captions[outcome]}
      control={
        <Segmented
          legend="Search"
          options={outcomes}
          value={outcome}
          onChange={setOutcome}
          inline
        />
      }
    >
      <div className={styles.field}>
        <Combobox
          label="City"
          helpText="Where your team meets most often."
          value={city}
          onChange={setCity}
          options={options}
          onSearch={(next) => void search(next, outcome)}
          loading={status === "loading"}
          loadingText="Loading cities"
          emptyText={text ? `No cities match "${text}".` : "No cities found."}
          errorText={status === "failed" ? "Could not load cities." : undefined}
          onRetry={() => void search(text, "finds")}
        />
      </div>
    </TryIt>
  );
}
