import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FarmingLibrary } from "./farming-library";
import { NewsWorkspace } from "./news-workspace";
import { CommunityWorkspace } from "./community-workspace";
import { buildFinanceCsv, FinanceWorkspace, formatInr } from "./finance-workspace";
import MarketplacePage from "@/app/dashboard/marketplace/page";

describe("functional module workspaces", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal("confirm", vi.fn(() => true));
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ items: [] }) })));
  });

  it("filters, opens, saves, and advances a farming guide", async () => {
    const user = userEvent.setup();
    render(<FarmingLibrary />);

    await user.type(screen.getByRole("searchbox"), "beekeeping");
    expect(screen.getByRole("heading", { name: "Apiculture (Beekeeping)" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Hydroponics" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save Apiculture (Beekeeping)" }));
    await user.click(screen.getByRole("button", { name: /Open guide/ }));
    expect(screen.getByRole("dialog", { name: "Apiculture (Beekeeping)" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Mark section read" }));
    expect(screen.getByText("Reading progress: 25%")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Add to playbook" }));
    expect(screen.getByRole("button", { name: "In playbook" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows a useful empty state and clears farming filters", async () => {
    const user = userEvent.setup();
    render(<FarmingLibrary />);
    await user.type(screen.getByRole("searchbox"), "no such guide");
    expect(screen.getByText("No matching guides")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByRole("heading", { name: "Hydroponics" })).toBeVisible();
  });

  it("filters news, opens a briefing, and persists an alert preference", async () => {
    const user = userEvent.setup();
    render(<NewsWorkspace />);

    await user.click(screen.getByRole("button", { name: "Weather" }));
    expect(screen.getByText(/coming rainfall window/i)).toBeVisible();
    expect(screen.queryByText(/Pune wholesale vegetable prices/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Read briefing →" }));
    expect(screen.getByRole("dialog", { name: /coming rainfall window/i })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Close briefing" }));

    await user.click(screen.getByRole("button", { name: /Manage alerts/ }));
    const dialog = screen.getByRole("dialog", { name: "News alert preferences" });
    await user.click(within(dialog).getByRole("checkbox", { name: "Market" }));
    await user.click(within(dialog).getByRole("button", { name: "Save alerts" }));
    expect(screen.getByText(/news alert categories saved/i)).toBeVisible();
  });

  it("validates and adds a community question and reply", async () => {
    const user = userEvent.setup();
    render(<CommunityWorkspace />);
    await user.click(screen.getByRole("button", { name: "Ask a question" }));
    const questionForm = screen.getByRole("dialog", { name: "Ask the farmer network" });
    fireEvent.change(within(questionForm).getByLabelText("Question"), { target: { value: "short" } });
    fireEvent.submit(questionForm);
    expect(screen.getByText(/at least 10 characters/i)).toBeVisible();
    fireEvent.change(within(questionForm).getByLabelText("Question"), { target: { value: "How should I prepare a fish pond before stocking?" } });
    fireEvent.change(within(questionForm).getByLabelText("Helpful context"), { target: { value: "The pond is newly lined." } });
    fireEvent.submit(questionForm);
    expect(screen.getByRole("heading", { name: /prepare a fish pond/i })).toBeVisible();
    await user.click(screen.getAllByRole("button", { name: "View & reply →" })[0]);
    const replyDialog = screen.getByRole("dialog", { name: "Discussion" });
    fireEvent.change(within(replyDialog).getByLabelText("Your reply"), { target: { value: "Test alkalinity first." } });
    fireEvent.submit(within(replyDialog).getByRole("button", { name: "Add reply" }).closest("form")!);
    expect(within(replyDialog).getByText(/Test alkalinity first/i)).toBeVisible();
  });

  it("calculates finance exports and handles an invalid local transaction", async () => {
    expect(formatInr(284000)).toBe("₹2.8L");
    expect(formatInr(4200)).toBe("₹4K");
    expect(buildFinanceCsv([{ id: "1", type: "income", category: "Milk", amount: 1200, date: "2026-09-27", note: 'Buyer said "good"' }])).toContain('"Buyer said ""good"""');

    const user = userEvent.setup();
    render(<FinanceWorkspace />);
    await user.click(screen.getByRole("button", { name: "Add transaction" }));
    const form = screen.getByRole("dialog", { name: "Add transaction" });
    fireEvent.change(within(form).getByLabelText("Category"), { target: { value: "Feed" } });
    fireEvent.change(within(form).getByLabelText("Amount in INR"), { target: { value: "0" } });
    fireEvent.submit(form);
    expect(screen.getByText(/amount greater than zero/i)).toBeVisible();
  });

  it("persists cart quantity and completes a clearly labelled sandbox checkout", async () => {
    const user = userEvent.setup();
    render(<MarketplacePage />);
    await user.click(screen.getAllByRole("button", { name: "Add to cart" })[0]);
    await user.click(screen.getByRole("button", { name: "Cart · 1" }));
    const cart = screen.getByRole("dialog", { name: "Your basket" });
    await user.click(within(cart).getByRole("button", { name: "Increase A2 farm milk" }));
    expect(within(cart).getAllByText("₹156")).toHaveLength(2);
    await user.click(within(cart).getByRole("button", { name: "Place sandbox order" }));
    expect(screen.getByText("Sandbox order confirmed")).toBeVisible();
    expect(screen.getByText(/No payment was charged/i)).toBeVisible();
  });
});
