// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { WhatIDo } from "./what-i-do";

afterEach(cleanup);

describe("WhatIDo", () => {
  it("shows the title", () => {
    render(<WhatIDo />);

    expect(
      screen.getByRole("heading", { level: 2, name: "What I do" }),
    ).toBeTruthy();
  });

  it("shows four tiles in order", () => {
    render(<WhatIDo />);

    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual([
      "Product design",
      "Design systems",
      "Design leadership",
      "Frontend engineering",
    ]);
  });

  it("each tile has its one sentence", () => {
    render(<WhatIDo />);

    expect(
      screen.getByText(
        "I turn research into flows and screens people understand on first use.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "I build the tokens and components that keep design and code in sync.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "I get every team pulling the same way, so good stuff ships faster.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "I build what I design, so the details survive to production.",
      ),
    ).toBeTruthy();
  });

  it("has no tags", () => {
    render(<WhatIDo />);

    expect(screen.queryByText("Figma")).toBeNull();
    expect(screen.queryByText("TypeScript")).toBeNull();
  });

  it("picking a theme recolours the section accent", () => {
    const { container } = render(<WhatIDo />);
    const section = container.querySelector("section")!;

    expect(section.style.getPropertyValue("--primary")).toBe("#7fb3c8");
    fireEvent.click(screen.getByRole("button", { name: "Volt" }));
    expect(section.style.getPropertyValue("--primary")).toBe("#a3b88a");
  });

  it("gives each interactive demo a named control", () => {
    render(<WhatIDo />);

    for (const name of ["Design stage", "Team state", "Card tone"]) {
      expect(screen.getByRole("group", { name })).toBeTruthy();
    }
  });
});
