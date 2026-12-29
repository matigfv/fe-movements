import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import userEvent from "@testing-library/user-event";
import CategoryCircleTable from "@/components/movements/tables/CategoryCircleTable";
import type { Category } from "@/models/Category";

describe("CategoryCircleTable", () => {
  const createMockCategory = (overrides?: Partial<Category>): Category => ({
    id: 1,
    description: "Hogar",
    isActive: true,
    isDeletable: true,
    workspaceId: 1,
    iconName: "HomeOutlined",
    iconColor: "#faad14",
    ...overrides,
  });

  it("renderiza el ícono de categoría con iconName e iconColor dinámicos", () => {
    const category = createMockCategory({
      description: "Hogar",
      iconName: "HomeOutlined",
      iconColor: "#faad14",
    });
    const { container } = render(
      <CategoryCircleTable categories={[category]} />,
    );

    const circle = container.querySelector("div[style*='border-radius']") as HTMLElement;
    expect(circle).toBeTruthy();
    expect(circle.style.backgroundColor).toBe("rgb(250, 173, 20)");
  });

  it("usa iconName e iconColor personalizados", () => {
    const category = createMockCategory({
      description: "Transporte",
      iconName: "CarOutlined",
      iconColor: "#9254de",
    });
    const { container } = render(
      <CategoryCircleTable categories={[category]} />,
    );

    const circle = container.querySelector("div[style*='border-radius']") as HTMLElement;
    expect(circle).toBeTruthy();
    expect(circle.style.backgroundColor).toBe("rgb(146, 84, 222)");
  });

  it("usa defaults cuando iconName e iconColor son null", () => {
    const category = createMockCategory({
      description: "Sin ícono",
      iconName: null,
      iconColor: null,
    });
    const { container } = render(
      <CategoryCircleTable categories={[category]} />,
    );

    const circle = container.querySelector("div[style*='border-radius']") as HTMLElement;
    expect(circle).toBeTruthy();
    expect(circle.style.backgroundColor).toBe("rgb(217, 217, 217)");
  });

  it("capitaliza correctamente el nombre de la categoría en el Popover", async () => {
    const user = userEvent.setup();
    const category = createMockCategory({
      description: "HOGAR",
    });
    const { container } = render(
      <CategoryCircleTable categories={[category]} />,
    );

    const circle = container.querySelector("div[style*='border-radius']");
    expect(circle).toBeTruthy();

    await user.hover(circle!);

    await screen.findByText("Hogar");
  });

  it("capitaliza correctamente categorías mixtas en el Popover", async () => {
    const user = userEvent.setup();
    const category = createMockCategory({
      description: "Sin Categoria",
    });
    const { container } = render(
      <CategoryCircleTable categories={[category]} />,
    );

    const circle = container.querySelector("div[style*='border-radius']");
    expect(circle).toBeTruthy();

    await user.hover(circle!);

    await screen.findByText("Sin categoria");
  });

  it("capitaliza correctamente categorías en minúsculas en el Popover", async () => {
    const user = userEvent.setup();
    const category = createMockCategory({
      description: "supermercado",
    });
    const { container } = render(
      <CategoryCircleTable categories={[category]} />,
    );

    const circle = container.querySelector("div[style*='border-radius']");
    expect(circle).toBeTruthy();

    await user.hover(circle!);

    await screen.findByText("Supermercado");
  });

  it("muestra 'Sin categoría' cuando no hay categorías", async () => {
    const user = userEvent.setup();
    const { container } = render(<CategoryCircleTable categories={[]} />);

    const circle = container.querySelector("div[style*='border-radius']");
    expect(circle).toBeTruthy();

    await user.hover(circle!);

    await screen.findByText("Sin categoría");
  });

  it("muestra 'Sin categoría' cuando categories es undefined", async () => {
    const user = userEvent.setup();
    const { container } = render(<CategoryCircleTable categories={undefined} />);

    const circle = container.querySelector("div[style*='border-radius']");
    expect(circle).toBeTruthy();

    await user.hover(circle!);

    await screen.findByText("Sin categoría");
  });

  it("capitaliza el atributo title del div", () => {
    const category = createMockCategory({
      description: "TECNOLOGIA",
    });
    const { container } = render(
      <CategoryCircleTable categories={[category]} />,
    );
    const circle = container.querySelector("div[title]") as HTMLElement;

    expect(circle.getAttribute("title")).toBe("Tecnologia");
  });

  it("soporta iconos personalizados de Ant Design", () => {
    const customCategories = [
      { iconName: "ShoppingCartOutlined", iconColor: "#52c41a" },
      { iconName: "VideoCameraOutlined", iconColor: "#13c2c2" },
      { iconName: "LaptopOutlined", iconColor: "#2f54eb" },
      { iconName: "GiftOutlined", iconColor: "#eb2f96" },
    ];

    customCategories.forEach((props) => {
      const category = createMockCategory(props);
      const { container } = render(
        <CategoryCircleTable categories={[category]} />,
      );
      const circle = container.querySelector("div[style*='border-radius']");
      expect(circle).toBeTruthy();
    });
  });

  it("renderiza un único círculo dividido en dos mitades cuando hay 2 categorías", () => {
    const categories = [
      createMockCategory({ id: 1, description: "Supermercado" }),
      createMockCategory({ id: 2, description: "Transporte" }),
    ];
    const { container } = render(
      <CategoryCircleTable categories={categories} />,
    );

    const circles = container.querySelectorAll("div[style*='border-radius: 50%']");
    expect(circles).toHaveLength(1);
    expect(circles[0].getAttribute("title")).toBe("Supermercado / Transporte");
  });

  it("muestra ambos íconos completos en el Popover al hacer hover sobre el círculo dividido", async () => {
    const user = userEvent.setup();
    const categories = [
      createMockCategory({ id: 1, description: "Supermercado" }),
      createMockCategory({ id: 2, description: "Transporte" }),
    ];
    const { container } = render(
      <CategoryCircleTable categories={categories} />,
    );

    const splitCircle = container.querySelector(
      "div[style*='border-radius: 50%']",
    ) as HTMLElement;
    expect(splitCircle).toBeTruthy();

    await user.hover(splitCircle);

    await screen.findByText("Supermercado");
    await screen.findByText("Transporte");
  });
});
