import { render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { Noise } from "./index";

afterEach(() => {
	vi.useRealTimers();
	vi.mocked(HTMLCanvasElement.prototype.getContext).mockReset();
});

it("keeps one pending frame across prop changes and cancels it on unmount", () => {
	vi.useFakeTimers({
		toFake: ["Date", "requestAnimationFrame", "cancelAnimationFrame"]
	});
	vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(
		{} as CanvasRenderingContext2D
	);

	const { rerender, unmount } = render(<Noise />);
	vi.advanceTimersToNextFrame();
	expect(vi.getTimerCount()).toBe(1);

	rerender(<Noise alpha={50} />);
	expect(vi.getTimerCount()).toBe(1);

	unmount();
	expect(vi.getTimerCount()).toBe(0);
});
