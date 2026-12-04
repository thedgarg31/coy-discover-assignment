// lucide-react 1.x ships without bundled .d.ts files in this install, so the
// icons used by the app are declared here.
declare module "lucide-react" {
  import type { FC, SVGProps } from "react";
  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    strokeWidth?: number | string;
    absoluteStrokeWidth?: boolean;
  }
  export type LucideIcon = FC<LucideProps>;
  export const House: LucideIcon;
  export const Compass: LucideIcon;
  export const Heart: LucideIcon;
  export const X: LucideIcon;
  export const MapPin: LucideIcon;
  export const RefreshCw: LucideIcon;
  export const LoaderCircle: LucideIcon;
  export const Sparkles: LucideIcon;
  export const Lock: LucideIcon;
  export const ShieldCheck: LucideIcon;
  export const ArrowLeft: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const WifiOff: LucideIcon;
  export const CircleCheck: LucideIcon;
  export const CircleAlert: LucideIcon;
  export const Info: LucideIcon;
  export const EyeOff: LucideIcon;
  export const Clock: LucideIcon;
}
