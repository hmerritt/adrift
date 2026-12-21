import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("has title", async ({ page }) => {
	await expect(page).toHaveTitle(/Adrift/i);

	await expect(
		page.getByText(/Template react app with batteries included/i)
	).toBeVisible();
});

test("applies StyleX styles on the home page", async ({ page }) => {
	const heading = page.getByRole("heading", { name: /^adrift$/i, level: 1 });
	await expect(heading).toHaveCSS("font-size", "100px");
	await expect(heading).toHaveCSS("color", "rgb(255, 255, 255)");
});
