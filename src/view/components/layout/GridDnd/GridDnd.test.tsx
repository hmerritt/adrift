import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { GridDnd } from "./GridDnd";

it("only maps real grid items before a drag starts", () => {
	render(
		<GridDnd
			data={[{ id: "first" }]}
			setData={vi.fn<() => void>()}
			getProps={({ id }) => ({ label: id })}
			renderWith={({ label }) => <span>{label}</span>}
		/>
	);

	expect(screen.getByText("first")).toBeVisible();
});
