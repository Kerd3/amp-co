import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AVAILABLE_IMAGES } from "@/data/available-images";
import { resolveImage } from "./public-images";

const FOLDERS = ["products", "hero", "categories", "lifestyle"];

function webpFilesOnDisk(): string[] {
  return FOLDERS.flatMap((folder) =>
    readdirSync(path.join(process.cwd(), "public", "images", folder))
      .filter((file) => file.endsWith(".webp"))
      .map((file) => `/images/${folder}/${file}`),
  ).sort();
}

describe("available images", () => {
  it("matches the WebP files in public/images (run npm run images:import after adding photos)", () => {
    expect([...AVAILABLE_IMAGES].sort()).toEqual(webpFilesOnDisk());
  });

  it("resolves listed images and returns null for missing ones", () => {
    expect(resolveImage(undefined)).toBeNull();
    expect(resolveImage("/images/products/not-a-real-photo.webp")).toBeNull();
    for (const src of AVAILABLE_IMAGES) expect(resolveImage(src)).toBe(src);
  });
});
