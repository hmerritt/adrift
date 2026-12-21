import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { type SxProp } from "lib/type-assertions";

export type ImageProps = React.JSX.IntrinsicElements["img"] &
	SxProp & {
		/** Maintains image aspect ratio - even when render width/height are fluid */
		aspectRatioMaintain?: boolean;
		/** Hides image while loading */
		hideWhileLoading?: boolean;
		/** Image source that is shown if `src` image fails to load (also shown while loading if `loadingSrc` is unset) */
		fallbackSrc?: string;
		/** Image source that is shown while `src` image is loading */
		loadingSrc?: string;
	};

// Each source starts with its own loading state, even after a previous error.
export const Image = (props: ImageProps) => <ImageSource key={props.src} {...props} />;

const ImageSource = ({
	sx,
	aspectRatioMaintain,
	fallbackSrc,
	height,
	hideWhileLoading,
	loadingSrc,
	src,
	width,
	onError,
	onLoad,
	...props
}: ImageProps) => {
	if (aspectRatioMaintain && (width == null || height == null)) {
		debug(
			"Image",
			"warn",
			"aspectRatioMaintain requires both width and height props"
		);
	}

	const usesFallback = !!fallbackSrc || !!loadingSrc;

	const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
	const isLoading = status === "loading";
	const hasError = status === "error";

	return (
		<>
			<img
				src={src}
				{...stylex.props(
					aspectRatioMaintain && styles.arm,
					hideWhileLoading && isLoading && styles.hidden, // Hide while loading
					!usesFallback && hasError && styles.hidden, // Hide when errored, and no fallback set
					usesFallback && status !== "loaded" && styles.none, // Hide when fallback is active
					sx
				)}
				draggable={false} // <- All websites should do this my my
				width={width}
				height={height}
				alt=""
				{...((onLoad || onError || usesFallback || hideWhileLoading) && {
					onLoad: (e) => {
						onLoad?.(e);
						setStatus("loaded");
					}
				})}
				{...((onError || usesFallback) && {
					onError: (e) => {
						onError?.(e);
						setStatus("error");
					}
				})}
				{...props}
			/>

			{usesFallback && (
				<img
					src={isLoading && loadingSrc ? loadingSrc : fallbackSrc}
					{...stylex.props(
						aspectRatioMaintain && styles.arm,
						status === "loaded" && styles.none,
						sx
					)}
					draggable={false}
					width={width}
					height={height}
					alt=""
					{...props}
				/>
			)}
		</>
	);
};

const styles = stylex.create({
	// aspectRatioMaintain
	arm: {
		height: "auto",
		maxWidth: "100%"
	},
	hidden: {
		opacity: 0
	},
	none: {
		display: "none"
	}
});
