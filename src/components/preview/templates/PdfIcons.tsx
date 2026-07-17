import { Svg, Path, Circle, Rect, Polyline, Line } from '@react-pdf/renderer';

interface IconProps {
  size?: number;
  color?: string;
  style?: any;
}

export function PdfMailIcon({ size = 11, color = '#9ca3af', style }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} style={style}>
      <Rect x="2" y="4" width="20" height="16" rx="2" stroke={color} strokeWidth={2} fill="none" />
      <Path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function PdfPhoneIcon({ size = 11, color = '#9ca3af', style }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} style={style}>
      <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function PdfMapPinIcon({ size = 11, color = '#9ca3af', style }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} style={style}>
      <Path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" stroke={color} strokeWidth={2} fill="none" />
      <Circle cx="12" cy="10" r="3" stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function PdfGlobeIcon({ size = 11, color = '#9ca3af', style }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} style={style}>
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth={2} fill="none" />
      <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke={color} strokeWidth={2} fill="none" />
      <Path d="M2 12h20" stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function PdfExternalLinkIcon({ size = 11, color = '#9ca3af', style }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} style={style}>
      <Path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" stroke={color} strokeWidth={2} fill="none" />
      <Polyline points="15 3 21 3 21 9" stroke={color} strokeWidth={2} fill="none" />
      <Line x1="10" y1="14" x2="21" y2="3" stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export function PdfGithubIcon({ size = 11, color = '#9ca3af', style }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} style={style}>
      <Path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" fill={color} />
    </Svg>
  );
}

export function PdfLinkedinIcon({ size = 11, color = '#9ca3af', style }: IconProps) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} style={style}>
      <Path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" fill={color} />
    </Svg>
  );
}
