import { readFileSync } from "node:fs";
import path from "node:path";
import { componentIds, type ComponentId } from "@/content/states";
import { stripForcedStates } from "./strip-forced-states";

export type Sources = Record<ComponentId, { tsx: string; css: string }>;

const read = (id: ComponentId, extension: string) =>
  readFileSync(
    path.join(process.cwd(), "components/specimens", id, `${id}.${extension}`),
    "utf8",
  );

/**
 * The real files behind the specimens. The page is static, so this runs once,
 * when the site is built. There is no second copy to keep up to date.
 */
export function readSources(): Sources {
  return Object.fromEntries(
    componentIds.map((id) => [
      id,
      {
        tsx: read(id, "tsx"),
        css: stripForcedStates(read(id, "module.css")),
      },
    ]),
  ) as Sources;
}
