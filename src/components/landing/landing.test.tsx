import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { ProductImage } from "@/components/products/ProductImage";
import { PRODUCTS, getProductById } from "@/data/products";
import { featuredOrder } from "@/lib/catalog";
import { emailSchema } from "@/lib/validation";
import { CategoryGrid } from "./CategoryGrid";
import { FEATURED_LIMIT, FeaturedProducts } from "./FeaturedProducts";
import { Newsletter } from "./Newsletter";

const items: ProductCardData[] = featuredOrder(PRODUCTS).map((product) => ({
  product,
  image: null,
}));

describe("ProductImage", () => {
  it("shows a placeholder named like the image when there is no file", () => {
    render(
      <ProductImage src={null} alt="Mini Speaker in Black" label="Mini Speaker" sizes="50vw" />,
    );
    expect(screen.getByRole("img", { name: "Mini Speaker in Black" })).toHaveTextContent(
      "Mini Speaker",
    );
  });

  it("swaps to the placeholder when the image fails to load", () => {
    render(
      <ProductImage
        src="/images/products/sp-mini-black-front.webp"
        alt="Mini Speaker in Black"
        label="Mini Speaker"
        sizes="50vw"
      />,
    );
    const img = screen.getByRole("img", { name: "Mini Speaker in Black" });
    expect(img.tagName).toBe("IMG");
    fireEvent.error(img);
    expect(screen.getByRole("img", { name: "Mini Speaker in Black" }).tagName).toBe("DIV");
  });

  it("hides a decorative placeholder from screen readers", () => {
    const { container } = render(<ProductImage src={null} alt="" label="Speakers" sizes="50vw" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe("ProductCard", () => {
  it("links to the product page and names its colours", () => {
    render(<ProductCard product={getProductById("hp-studio")!} image={null} />);
    expect(screen.getByRole("link", { name: "Studio ANC Headphones" })).toHaveAttribute(
      "href",
      "/product/studio-anc-headphones",
    );
    expect(screen.getByText("Featured")).toBeInTheDocument();
    expect(screen.getByText("Available in Black, White and Blue")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Studio ANC Headphones in Black" })).toBeInTheDocument();
  });

  it("marks a sold-out product", () => {
    render(<ProductCard product={getProductById("wr-band")!} image={null} />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });

  it("names a single colour without a list", () => {
    render(<ProductCard product={getProductById("ac-cable")!} image={null} />);
    expect(screen.getByText("Available in Black")).toBeInTheDocument();
  });
});

describe("FeaturedProducts", () => {
  const productNames = () =>
    within(screen.getByRole("region", { name: "Featured products" }))
      .queryAllByRole("article")
      .map((article) => within(article).getByRole("heading").textContent);

  it(`shows the first ${FEATURED_LIMIT} products with All selected`, () => {
    render(<FeaturedProducts items={items} />);
    expect(screen.getByRole("button", { name: "All products" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(productNames()).toHaveLength(FEATURED_LIMIT);
    expect(screen.getByRole("status")).toHaveTextContent(`Showing ${FEATURED_LIMIT} products`);
    // A curated selection, so the All pill shows no count (category pills do).
    expect(screen.getByRole("button", { name: "All products" })).toHaveTextContent(/^All$/);
    expect(screen.getByRole("button", { name: "Speakers 2 products" })).toHaveTextContent(
      "Speakers 2",
    );
  });

  it("filters by category without a reload and announces the result", async () => {
    const user = userEvent.setup();
    render(<FeaturedProducts items={items} />);
    await user.click(screen.getByRole("button", { name: "Speakers 2 products" }));
    expect(screen.getByRole("button", { name: "Speakers 2 products" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "All products" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(productNames()).toEqual(["Mini Speaker", "Tower Speaker (waterproof)"]);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 products in Speakers");
  });

  it("shows a message and a way back when a category is empty", async () => {
    const user = userEvent.setup();
    render(<FeaturedProducts items={items.filter((i) => i.product.category !== "earbuds")} />);
    await user.click(screen.getByRole("button", { name: "Earbuds 0 products" }));
    expect(screen.getByText("No earbuds to show yet.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("No products in Earbuds");
    await user.click(screen.getByRole("button", { name: "Show all products" }));
    expect(productNames()).toHaveLength(FEATURED_LIMIT);
  });
});

describe("CategoryGrid", () => {
  it("links each category to the filtered shop with a product count", () => {
    render(
      <CategoryGrid
        categories={[
          { id: "speakers", name: "Speakers", count: 2, image: null },
          { id: "wearables", name: "Wearables", count: 1, image: null },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Speakers 2 products" })).toHaveAttribute(
      "href",
      "/shop?category=speakers",
    );
    expect(screen.getByRole("link", { name: "Wearables 1 product" })).toBeInTheDocument();
  });
});

describe("Newsletter", () => {
  it("asks for an email when submitted empty", async () => {
    const user = userEvent.setup();
    render(<Newsletter />);
    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    const input = screen.getByRole("textbox", { name: "Email address" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter your email address.");
  });

  it("rejects an invalid email", async () => {
    const user = userEvent.setup();
    render(<Newsletter />);
    await user.type(screen.getByRole("textbox", { name: "Email address" }), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(await screen.findByText(/Enter a valid email address/)).toBeInTheDocument();
  });

  it("confirms a valid email and can start over", async () => {
    const user = userEvent.setup();
    render(<Newsletter />);
    await user.type(screen.getByRole("textbox", { name: "Email address" }), " nina@example.ph ");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(await screen.findByText("You're on the list.")).toBeInTheDocument();
    expect(screen.getByText(/nina@example\.ph/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Use a different email" }));
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue("");
  });
});

describe("emailSchema", () => {
  it("trims and accepts valid addresses", () => {
    expect(emailSchema.parse("  name@example.com ")).toBe("name@example.com");
  });

  it.each(["", "   ", "name@", "@example.com", "name example.com", `${"a".repeat(250)}@x.com`])(
    "rejects %j",
    (value) => {
      expect(emailSchema.safeParse(value).success).toBe(false);
    },
  );
});
