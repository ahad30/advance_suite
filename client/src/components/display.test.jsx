import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Breadcrumbs from "./Breadcrumbs/Breadcrumbs";
import Button from "./Button/Button";
import IconButton from "./IconButton/IconButton";
import Input from "./Input/Input";
import PriceTag from "./PriceTag/PriceTag";
import Rating from "./Rating/Rating";

describe("Rating", () => {
	it("is read as one sentence rather than five icons", () => {
		render(<Rating value={4.333} count={3} />);
		expect(screen.getByRole("img", { name: "Rated 4.3 out of 5, 3 reviews" })).toBeInTheDocument();
	});
	it("uses the singular for one review", () => {
		render(<Rating value={5} count={1} />);
		expect(screen.getByRole("img", { name: "Rated 5 out of 5, 1 review" })).toBeInTheDocument();
	});
});

describe("PriceTag", () => {
	it("shows a plain price", () => {
		render(<PriceTag price={38550} />);
		expect(screen.getByText("$385.50")).toBeInTheDocument();
	});
	it("announces a sale price and the old price", () => {
		render(<PriceTag price={38500} compareAtPrice={44500} />);
		expect(screen.getByText("Sale price $385, was $445")).toHaveClass("sr-only");
	});
	it("ignores a compare-at price that is not higher", () => {
		render(<PriceTag price={38500} compareAtPrice={38500} />);
		expect(screen.queryByText(/was/)).not.toBeInTheDocument();
	});
});

describe("Breadcrumbs", () => {
	it("links the trail and marks the current page", () => {
		render(
			<MemoryRouter>
				<Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shop", to: "/products" }, { label: "Solids" }]} />
			</MemoryRouter>,
		);
		expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/products");
		expect(screen.getByText("Solids")).toHaveAttribute("aria-current", "page");
	});
});

describe("Button", () => {
	it("renders a link when given `to`", () => {
		render(
			<MemoryRouter>
				<Button to="/products">Shop</Button>
			</MemoryRouter>,
		);
		expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/products");
	});
	it("is busy and disabled while loading", async () => {
		const onClick = vi.fn();
		render(
			<Button loading onClick={onClick}>
				Save
			</Button>,
		);
		const button = screen.getByRole("button", { name: /Save/ });
		expect(button).toBeDisabled();
		expect(button).toHaveAttribute("aria-busy", "true");
		await userEvent.setup().click(button);
		expect(onClick).not.toHaveBeenCalled();
	});
});

describe("IconButton", () => {
	it("names itself, including the count", () => {
		render(<IconButton label="Cart" icon={<svg />} count={120} />);
		expect(screen.getByRole("button", { name: "Cart (120)" })).toHaveTextContent("99+");
	});
});

describe("Input", () => {
	it("is labelled and describes itself by its error", () => {
		render(<Input label="Email" hint="We never share it" error="Enter a valid email" />);
		const input = screen.getByLabelText("Email");
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(input).toHaveAccessibleDescription("Enter a valid email");
		expect(screen.queryByText("We never share it")).not.toBeInTheDocument();
	});
	it("is described by its hint when valid", () => {
		render(<Input label="Email" hint="We never share it" />);
		expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("We never share it");
	});
});
