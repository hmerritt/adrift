import * as stylex from "@stylexjs/stylex";
import { getStyle, render, selectTestId } from "tests";
import { describe, expect, test } from "vitest";

import { colors } from "../../lib/styles/colors.stylex";
import { shadowFn, shadows } from "../../lib/styles/shadows.stylex";
import { variables } from "../../lib/styles/variables.stylex";

/**
 * Mini mock component to test StyleX styles are being compiled correctly.
 *
 * @TODO E2E tests
 */

export const StylesMock = () => (
	<div
		data-testid="StylesMock"
		{...stylex.props(styles.container, styles.shadow, styles.variable)}
	>
		<h1
			data-testid="title"
			{...stylex.props(styles.title, shadowFn.textBlock(colors.test1))}
		>
			Title
		</h1>
		<h2 data-testid="sub-title" {...stylex.props(styles.subTitle)}>
			Sub Title
		</h2>
		<span data-testid="box-shadow" {...stylex.props(shadowFn.boxBlock(colors.test2))}>
			Box Shadow Fn
		</span>
	</div>
);

const styles = stylex.create({
	container: {
		marginLeft: "auto",
		marginRight: "auto",
		maxWidth: "567px",
		transition: "all 80ms ease"
	},
	shadow: {
		boxShadow: shadows.test2
	},
	subTitle: {
		color: colors.test2
	},
	title: {
		color: colors.test1
	},
	variable: {
		width: variables.test1
	}
});

describe("StyleX theme", () => {
	test("renders colors", async () => {
		const { container } = await render(<StylesMock />);

		const styleTitle = getStyle(selectTestId(container, "title"));
		expect(styleTitle.color).toBe("rgb(56, 161, 105)");

		const styleSubTitle = getStyle(selectTestId(container, "sub-title"));
		expect(styleSubTitle.color).toBe("rgb(221, 107, 32)");
	});

	test("renders mixins", async () => {
		const { container } = await render(<StylesMock />);

		const styleContainer = getStyle(selectTestId(container, "StylesMock"));
		expect(styleContainer.maxWidth).toBe("567px");
		expect(styleContainer.marginLeft).toBe("auto");
		expect(styleContainer.marginRight).toBe("auto");
		expect(styleContainer.transitionProperty).toBe("all");
		expect(styleContainer.transitionDuration).toBe("0.08s");
		expect(styleContainer.transitionTimingFunction).toBe("ease");
	});

	test("renders shadows", async () => {
		const { container } = await render(<StylesMock />);

		const styleContainer = getStyle(selectTestId(container, "StylesMock"));
		expect(styleContainer.boxShadow).toBe(
			"rgba(0, 0, 0, 0.12) 0px 1px 3px, rgba(0, 0, 0, 0.24) 0px 1px 2px"
		);

		const blockShadow = (color: string) =>
			Array.from({ length: 24 }, (_, i) => {
				const offset = `${(i + 1) / 4}px`;
				return `${color} ${offset} ${offset}`;
			}).join(", ");

		const styleTitle = getStyle(selectTestId(container, "title"));
		expect(styleTitle.textShadow).toBe(blockShadow("rgb(56, 161, 105)"));

		const styleBoxShadow = getStyle(selectTestId(container, "box-shadow"));
		expect(styleBoxShadow.boxShadow).toBe(blockShadow("rgb(221, 107, 32)"));
	});

	test("renders variables", async () => {
		const { container } = await render(<StylesMock />);

		const styleContainer = getStyle(selectTestId(container, "StylesMock"));
		expect(styleContainer.width).toBe("5678px");
	});
});
