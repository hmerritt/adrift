import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { testBasicComponent } from "tests/macros";

import { Image, ImageProps } from "./index";

describe("Image component", () => {
	(global as any).env = { isProd: false };

	it("shows the loading image again and then the replacement after an error", () => {
		const props = {
			alt: "cover",
			loadingSrc: "/loading.png",
			fallbackSrc: "/fallback.png"
		};
		const { rerender } = render(<Image {...props} src="/broken.png" />);
		fireEvent.error(screen.getAllByAltText("cover")[0]);
		expect(screen.getByRole("img")).toHaveAttribute("src", "/fallback.png");

		rerender(<Image {...props} src="/replacement.png" />);
		expect(screen.getByRole("img")).toHaveAttribute("src", "/loading.png");
		fireEvent.load(screen.getAllByAltText("cover")[0]);
		expect(screen.getByRole("img")).toHaveAttribute("src", "/replacement.png");
	});

	it("reveals a successful replacement without a fallback or load handler", () => {
		const onError = vi.fn<React.ReactEventHandler<HTMLImageElement>>();
		const { rerender } = render(
			<Image alt="cover" src="/broken.png" onError={onError} />
		);
		fireEvent.error(screen.getByAltText("cover"));
		expect(onError).toHaveBeenCalledOnce();
		expect(screen.getByAltText("cover")).not.toBeVisible();

		rerender(<Image alt="cover" src="/replacement.png" onError={onError} />);
		fireEvent.load(screen.getByAltText("cover"));
		expect(screen.getByAltText("cover")).toBeVisible();
	});

	testBasicComponent<ImageProps>({
		name: "(default)",
		Component: Image,
		props: {},
		hasSx: true,
		shouldNotHaveStyles: {
			height: "auto",
			maxWidth: "100%",
			display: "none",
			opacity: 0
		}
	});

	testBasicComponent<ImageProps>({
		name: "aspectRatioMaintain",
		Component: Image,
		props: {
			width: 100,
			height: 100,
			aspectRatioMaintain: true
		},
		hasSx: true,
		shouldHaveStyles: {
			height: "auto",
			maxWidth: "100%"
		},
		shouldNotHaveStyles: {
			display: "none",
			opacity: 0
		}
	});
});
