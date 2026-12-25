import { test, expect } from "vitest";
import { direction } from "./conflict";
test("sync checks ancestry instead of system time", () => {
  const a = { revision: "A", base: "A" },
    b = { revision: "B", base: "A" },
    c = { revision: "C", base: "A" };
  expect(direction(a)).toBe("upload");
  expect(direction(a, a)).toBe("current");
  expect(direction(b, a)).toBe("upload");
  expect(direction(a, b)).toBe("download");
  expect(direction(b, c)).toBe("compare");
  expect(direction(c, b)).toBe("compare");
});
