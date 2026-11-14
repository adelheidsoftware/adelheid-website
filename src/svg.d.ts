/// <reference types="vite-plugin-svgr/client" />

// SVG imports with ?react suffix return React components
declare module "*.svg?react" {
	import type { FC, SVGProps } from "react";
	const ReactComponent: FC<SVGProps<SVGSVGElement> & { title?: string }>;
	export { ReactComponent };
	export default ReactComponent;
}
