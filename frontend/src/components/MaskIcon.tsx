import { Box } from '@mui/material';

type MaskIconProps = {
  /** URL of one of the design's SVG icons (src/assets/icons) */
  src: string;
  size?: number;
  /** Any CSS color; defaults to the surrounding text color */
  color?: string;
};

/**
 * Shows a design icon in any color: the SVG file is used as a mask (stencil)
 * and filled with `color`, so the same icon can be grey normally and teal when active.
 */
export function MaskIcon({ src, size = 18, color = 'currentColor' }: MaskIconProps) {
  const mask = `url("${src}") center / contain no-repeat`;
  return (
    <Box
      component="span"
      aria-hidden
      sx={{ display: 'inline-block', flexShrink: 0, width: size, height: size, bgcolor: color, mask, WebkitMask: mask }}
    />
  );
}
