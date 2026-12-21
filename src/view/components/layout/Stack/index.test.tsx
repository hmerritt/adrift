// For toHaveStyle, etc.
import * as stylex from "@stylexjs/stylex";
import { screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import { testBasicComponent } from "tests/macros";
import { renderBasic as render } from "tests/render";
import { remToPx } from "tests/utils";

import { FlexProps } from "view/components";

import { Stack } from "./index";

vi.mock("view/components", async (importOriginal) => {
	const actual = await importOriginal<typeof import("view/components")>();
	return {
		...actual,
		Flex: vi.fn(
			({
				children,
				sx,
				style,
				className,
				row: _,
				...rest
			}: FlexProps & { sx?: any }) => {
				const resolvedProps = stylex.props(sx);
				const mergedStyle = { ...style, ...resolvedProps.style };
				const mergedClassName =
					`${className || ""} ${resolvedProps.className || ""}`.trim();

				return (
					<div
						style={mergedStyle}
						className={mergedClassName}
						data-testid="mock-flex"
						{...rest}
					>
						{children}
					</div>
				);
			}
		)
	};
});

const customStyles = stylex.create({
	override: {
		backgroundColor: "blue",
		padding: "10px"
	}
});

describe("Stack component", () => {
	testBasicComponent({
		name: "(default)",
		Component: Stack,
		props: {
			spacing: 1
		},
		hasChildren: true,
		hasSx: true,
		shouldHaveStyles: {
			display: "flex",
			flexDirection: "column",
			gap: remToPx(0.2)
		}
	});

	test("applies row direction when row prop is true", async () => {
		await render(<Stack row>Child</Stack>);
		const $el = screen.getByTestId("mock-flex");

		expect($el).toHaveStyle("flex-direction: row");
	});

	test.each([
		{ spacing: 0, expectedRem: 0 },
		{ spacing: 1, expectedRem: 0.2 },
		{ spacing: 2, expectedRem: 0.5 },
		{ spacing: 3, expectedRem: 1 },
		{ spacing: 4, expectedRem: 1.5 },
		{ spacing: 5, expectedRem: 2 },
		{ spacing: 6, expectedRem: 2.5 },
		{ spacing: 7, expectedRem: 3 },
		{ spacing: 8, expectedRem: 3.5 },
		{ spacing: 9, expectedRem: 4 },
		{ spacing: 10, expectedRem: 4.5 },
		{ spacing: 11, expectedRem: 5 },
		{ spacing: 12, expectedRem: 5.5 },
		{ spacing: 13, expectedRem: 6 },
		{ spacing: 14, expectedRem: 6.5 },
		{ spacing: 15, expectedRem: 7 }
	] as const)(
		"applies correct gap for spacing $spacing",
		async ({ spacing, expectedRem }) => {
			await render(<Stack spacing={spacing}>Child</Stack>);
			const $el = screen.getByTestId("mock-flex");

			expect($el).toHaveStyle({ gap: remToPx(expectedRem) });
		}
	);

	test("merges custom sx styles with default styles", async () => {
		await render(
			<Stack spacing={2} sx={customStyles.override}>
				Child
			</Stack>
		);
		const $el = screen.getByTestId("mock-flex");

		// Check default styles are still applied
		expect($el).toHaveStyle("display: flex");
		expect($el).toHaveStyle("flex-direction: column");
		expect($el).toHaveStyle({ gap: remToPx(0.5) });

		// Check custom styles are applied
		expect($el).toHaveStyle("background-color: rgb(0, 0, 255)");
		expect($el).toHaveStyle("padding: 10px");
	});

	test("merges custom sx styles with specified props (row=true, spacing=5)", async () => {
		await render(
			<Stack row spacing={5} sx={customStyles.override}>
				Child
			</Stack>
		);
		const $el = screen.getByTestId("mock-flex");

		// Check specified prop styles are applied
		expect($el).toHaveStyle("display: flex");
		expect($el).toHaveStyle("flex-direction: row");
		expect($el).toHaveStyle({ gap: remToPx(2) });

		// Check custom styles are applied and potentially override (though none conflict here)
		expect($el).toHaveStyle("background-color: rgb(0, 0, 255)");
		expect($el).toHaveStyle("padding: 10px");
	});

	test("passes through other props to the underlying Flex component", async () => {
		await render(
			<Stack id="my-stack" data-custom="value" aria-label="My Stack Section">
				Child
			</Stack>
		);
		const $el = screen.getByTestId("mock-flex");

		expect($el).toHaveAttribute("id", "my-stack");
		expect($el).toHaveAttribute("data-custom", "value");
		expect($el).toHaveAttribute("aria-label", "My Stack Section");
	});
});
