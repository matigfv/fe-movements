import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WorkspaceOnboarding from "@/components/onboarding/WorkspaceOnboarding";
import CategoryOnboarding from "@/components/onboarding/CategoryOnboarding";
import CurrencyOnboarding from "@/components/onboarding/CurrencyOnboarding";
import IncomeOnboarding from "@/components/onboarding/IncomeOnboarding";
import IntroOnboarding from "@/components/onboarding/IntroOnboarding";

describe("onboarding does not lose what was typed", () => {
  it.each([
    ["workspace", WorkspaceOnboarding, /Familia, Trabajo/],
    ["category", CategoryOnboarding, /Hogar, Transporte/],
  ])("%s: an invalid name blocks Siguiente and Terminar ahora", async (_, Step, placeholder) => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    const onFinishNow = vi.fn();
    render(<Step initialValues={{}} onNext={onNext} onPrev={vi.fn()} onFinishNow={onFinishNow} />);

    await user.type(screen.getByPlaceholderText(placeholder), "Casa_2026");
    await user.click(screen.getByText("Siguiente"));
    await user.click(screen.getByText("Terminar ahora con esto"));

    expect(await screen.findByText(/Usá letras, números/)).toBeInTheDocument();
    expect(onNext).not.toHaveBeenCalled();
    expect(onFinishNow).not.toHaveBeenCalled();
  });

  it("currency: a half filled entry blocks Siguiente", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    render(<CurrencyOnboarding initialValues={{}} onNext={onNext} onPrev={vi.fn()} />);

    await user.type(screen.getByPlaceholderText("Ej: USD, ARS..."), "ARS");
    await user.click(screen.getByText("Siguiente"));

    expect(await screen.findByText("Ingresá el nombre de la moneda")).toBeInTheDocument();
    expect(onNext).not.toHaveBeenCalled();
  });
});

describe("income step", () => {
  it("offers suggested currencies and banks when none were added", async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(<IncomeOnboarding initialValues={{}} onFinish={onFinish} onPrev={vi.fn()} />);
    const [currency, bank] = screen.getAllByRole("combobox");

    await user.type(screen.getByPlaceholderText("50000"), "100");
    await user.click(currency);
    await user.click(await screen.findByText("EUR — Euro"));
    await user.type(bank, "bbva");
    await user.click(screen.getByText("Finalizar"));

    await vi.waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith(
        expect.objectContaining({ amount: 100, currency: "EUR", bank: "bbva" }),
      ),
    );
  });

  it("asks for a bank when there is an amount, so the income is not dropped", async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(<IncomeOnboarding initialValues={{}} onFinish={onFinish} onPrev={vi.fn()} />);

    await user.type(screen.getByPlaceholderText("50000"), "100");
    await user.click(screen.getByText("Finalizar"));

    expect(await screen.findByText("Elegí el banco del ingreso")).toBeInTheDocument();
    expect(onFinish).not.toHaveBeenCalled();
  });
});

describe("intro step", () => {
  it("says why Empezar is disabled", () => {
    render(<IntroOnboarding onNext={vi.fn()} />);
    expect(screen.getByText("Aceptá las condiciones para empezar.")).toBeInTheDocument();
  });
});
