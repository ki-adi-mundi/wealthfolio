import { render } from "@/test/render";
import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AssetNotes } from "./asset-notes";

vi.mock("@/adapters", () => ({ openUrlInBrowser: vi.fn() }));

function renderNotes(notes?: string | null) {
  return render(
    <MemoryRouter>
      <AssetNotes notes={notes} emptyText="No notes added." />
    </MemoryRouter>,
  );
}

describe("AssetNotes", () => {
  it("renders headings, lists and tables", () => {
    renderNotes(
      "## Teza\n\n- pierwszy\n- drugi\n\n| Data | Cena |\n|---|---|\n| 2026-12-01 | 140 |",
    );

    expect(screen.getByRole("heading", { name: "Teza" })).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("cell", { name: "140" })).toBeVisible();
  });

  it("links out for web addresses and inside the app for paths", () => {
    renderNotes("[źródło](https://example.com/a) i [NBIS](/holdings/NBIS)");

    expect(screen.getByRole("link", { name: "źródło" })).toHaveAttribute(
      "href",
      "https://example.com/a",
    );
    expect(screen.getByRole("link", { name: "NBIS" })).toHaveAttribute("href", "/holdings/NBIS");
  });

  it("fetches no images and renders no raw HTML or script links", () => {
    const { container } = renderNotes(
      "![wykres](https://example.com/x.png)\n\n<b id='raw'>x</b>\n\n[zły](javascript:alert(1))",
    );

    expect(container.querySelector("img")).toBeNull();
    expect(container).toHaveTextContent("wykres");
    expect(container.querySelector("#raw")).toBeNull();
    expect(container.innerHTML).not.toContain('href="javascript:');
  });

  it.each([undefined, null, "", "  "])("shows the empty text for %j", (notes) => {
    renderNotes(notes);
    expect(screen.getByText("No notes added.")).toBeVisible();
  });
});
