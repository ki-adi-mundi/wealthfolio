import { render } from "@/test/render";
import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { CompositionTooltip, CustomizedContent } from "./composition-chart";

vi.mock("@/hooks/use-balance-privacy", () => ({
  useBalancePrivacy: () => ({ isBalanceHidden: false, toggleBalanceVisibility: vi.fn() }),
}));

function renderTile(props: { allocation?: number | null; side: number }) {
  return render(
    <MemoryRouter>
      <svg>
        <CustomizedContent
          depth={1}
          width={props.side}
          height={props.side}
          symbol="NBIS"
          gain={0.0123}
          allocation={props.allocation}
        />
      </svg>
    </MemoryRouter>,
  );
}

function renderTooltip(allocation: number | null) {
  return render(
    <CompositionTooltip
      active
      payload={[{ value: 1000, payload: { symbol: "NBIS", gain: 0.0123, allocation } }]}
    />,
  );
}

describe("composition treemap allocation", () => {
  it("shows the allocation under the return", () => {
    renderTile({ allocation: 0.0668, side: 120 });
    expect(screen.getByText("+1.23%")).toBeInTheDocument();
    expect(screen.getByText("6.68%")).toBeInTheDocument();
  });

  it("leaves it out of a small tile", () => {
    renderTile({ allocation: 0.0668, side: 55 });
    expect(screen.getByText("+1.23%")).toBeInTheDocument();
    expect(screen.queryByText("6.68%")).not.toBeInTheDocument();
  });

  it("leaves it out when the weight is unknown", () => {
    const { container } = renderTile({ allocation: null, side: 120 });
    expect(container.querySelectorAll("text")).toHaveLength(2);
  });

  it("shows it in the tooltip, and a dash when it is unknown", () => {
    const { unmount } = renderTooltip(0.0668);
    expect(screen.getByText("6.68%")).toBeInTheDocument();
    unmount();
    renderTooltip(null);
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
