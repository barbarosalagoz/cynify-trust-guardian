/**
 * Article 50(5) timing tests for the Cynify Assistant disclosure.
 *
 * Article 50(5) requires the disclosure to reach the person at the latest at
 * the time of the first interaction, in a clear and distinguishable form. That
 * makes placement a timing property, not a styling one — so these tests assert
 * *structure*, not appearance.
 *
 * The regression these guard against is real and shipped: the disclosure was
 * originally the first element inside the scrolling message area, which reads
 * as correct and passes a naive "is it in the document?" check. But the
 * widget's scroll-to-bottom effect fires on mount and again on mode selection,
 * so on a short viewport the disclosure could be carried out of view before the
 * visitor had sent anything. See compliance/article50-decision-log.md §1.
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageProvider } from "@/contexts/LanguageContext";

vi.mock("@/integrations/supabase/db", () => ({
  supabase: { functions: { invoke: vi.fn().mockResolvedValue({ data: { reply: "ok" }, error: null }) } },
}));

vi.mock("@/components/security/TurnstileWidget", () => ({
  default: () => <div data-testid="turnstile-stub" />,
}));

vi.mock("@/assets/brand", () => ({ lockupWhite: "lockup.svg", markWhite: "mark.svg" }));

vi.mock("@/lib/webinar", () => ({
  webinarConfig: { registrationUrl: "https://example.invalid/webinar" },
}));

import ChatAssistant from "./ChatAssistant";

const renderWidget = (lang: "tr" | "en") => {
  localStorage.setItem("cynify_lang", lang);
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <ChatAssistant />
      </LanguageProvider>
    </MemoryRouter>,
  );
};

// fireEvent rather than user-event: the latter is not a dependency of this
// repo, and adding one to package.json would ripple into the Lovable sync for
// no benefit these tests need.
const openPanel = (lang: "tr" | "en") => {
  renderWidget(lang);
  fireEvent.click(
    screen.getByRole("button", {
      name: lang === "en" ? /open the cynify ai assistant/i : /yapay zekâ asistanını aç/i,
    }),
  );
};

beforeEach(() => {
  localStorage.clear();
  // jsdom does not implement Element.scrollTo. The widget's scroll-to-bottom
  // effect is precisely the behaviour that caused the original defect, so it
  // must keep running in these tests rather than being disabled -- stub the
  // missing DOM method instead.
  Element.prototype.scrollTo = vi.fn();
});

describe("Article 50(5) disclosure timing", () => {
  it.each(["tr", "en"] as const)("shows the disclosure as soon as the panel opens (%s)", (lang) => {
    openPanel(lang);

    const disclosure = screen.getByTestId("ai-disclosure");
    expect(disclosure).toBeInTheDocument();
    expect(disclosure).toBeVisible();

    // States the person is dealing with an AI and not a human.
    const text = disclosure.textContent ?? "";
    if (lang === "en") {
      expect(text).toMatch(/AI assistant/i);
      expect(text).toMatch(/not a human/i);
    } else {
      expect(text).toMatch(/yapay zekâ/i);
      expect(text).toMatch(/insan bir temsilciyle değil/i);
    }
  });

  it.each(["tr", "en"] as const)(
    "keeps the disclosure outside the scrolling message area (%s)",
    (lang) => {
      openPanel(lang);

      const disclosure = screen.getByTestId("ai-disclosure");
      const dialog = screen.getByRole("dialog");
      const scrollRegion = dialog.querySelector(".overflow-y-auto");

      expect(scrollRegion).not.toBeNull();
      // The whole point: nothing about scroll position, message volume or
      // viewport height can move the disclosure, because it is not in the
      // region that scrolls. If this fails, the timing guarantee is gone even
      // though the disclosure is still "on screen" in a desktop browser.
      expect(scrollRegion!.contains(disclosure)).toBe(false);
    },
  );

  it("renders the disclosure before the message input in document order", () => {
    openPanel("en");

    const disclosure = screen.getByTestId("ai-disclosure");
    const input = screen.getByRole("textbox");

    const position = disclosure.compareDocumentPosition(input);
    expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("disclosure is present while the visitor still cannot send anything", () => {
    openPanel("en");

    // Before a mode is chosen the input is disabled, so no exchange is
    // possible — and the disclosure is already there.
    expect(screen.getByTestId("ai-disclosure")).toBeVisible();
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("survives choosing a mode — the step that used to scroll it away", () => {
    openPanel("en");

    fireEvent.click(screen.getByRole("button", { name: /asking for my company/i }));

    expect(screen.getByTestId("ai-disclosure")).toBeVisible();
    expect(screen.getByRole("textbox")).toBeEnabled();

    const dialog = screen.getByRole("dialog");
    const scrollRegion = dialog.querySelector(".overflow-y-auto");
    expect(scrollRegion!.contains(screen.getByTestId("ai-disclosure"))).toBe(false);
  });

  it("is not hidden behind an info icon or a disclosure control", () => {
    openPanel("en");

    const disclosure = screen.getByTestId("ai-disclosure");
    // Article 50(5) requires a clear and distinguishable form. Information
    // reachable only by clicking is made available, not provided.
    expect(disclosure.closest("details")).toBeNull();
    expect(disclosure.closest("[hidden]")).toBeNull();
    expect(disclosure.getAttribute("aria-hidden")).not.toBe("true");
  });

  it("marks the assistant as AI in the panel header as well", () => {
    openPanel("en");

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("AI")).toBeInTheDocument();
  });
});

describe("Disclosure accessibility (audit D-1, D-2)", () => {
  it("moves focus into the dialog when it opens", () => {
    openPanel("en");
    // Without this the launcher keeps focus and a screen-reader user is never
    // taken to the disclosure.
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
  });

  it("announces the disclosure as the dialog's description", () => {
    openPanel("en");

    const dialog = screen.getByRole("dialog");
    const disclosure = screen.getByTestId("ai-disclosure");

    expect(disclosure.id).toBeTruthy();
    expect(dialog).toHaveAttribute("aria-describedby", disclosure.id);
  });

  it("renders the disclosure no smaller than the surrounding conversational copy", () => {
    openPanel("en");
    // The legally significant text must not be the smallest text in the panel.
    expect(screen.getByTestId("ai-disclosure").className).not.toMatch(/text-\[1[012]px\]/);
  });
});

describe("Article 50 launcher marking", () => {
  it.each(["tr", "en"] as const)("names the assistant as AI in the launcher's accessible name (%s)", (lang) => {
    localStorage.setItem("cynify_lang", lang);
    renderWidget(lang);

    const launcher = screen.getByRole("button", {
      name: lang === "en" ? /open the cynify ai assistant/i : /cynify yapay zekâ asistanını aç/i,
    });
    expect(launcher).toBeInTheDocument();
  });

  it("shows a visible AI marker on the closed launcher", () => {
    renderWidget("en");

    // Before the panel is opened at all: on the stricter reading of
    // "first interaction or exposure", this is the exposure point.
    expect(screen.getByTestId("ai-launcher-badge")).toBeVisible();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("does not announce the AI marker twice to screen readers", () => {
    renderWidget("en");

    // The accessible name already says "AI"; the visual badge is decorative.
    expect(screen.getByTestId("ai-launcher-badge")).toHaveAttribute("aria-hidden", "true");
  });

  it("replaces the marker with the close affordance once the panel is open", () => {
    openPanel("en");

    expect(screen.queryByTestId("ai-launcher-badge")).toBeNull();
    expect(screen.getByTestId("ai-disclosure")).toBeVisible();
  });
});
