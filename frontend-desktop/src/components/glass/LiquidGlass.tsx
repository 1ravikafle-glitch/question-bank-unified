import React from 'react';
import '@shayxo.dev/liquidglass';
import { glassEnabled } from '@/config/glass';

/**
 * Thin wrapper around the framework-agnostic <liquid-glass> element
 * (the Liquid Glass web component).
 *
 * React 18 lowercases attribute names on custom elements, so the layout lives
 * on an ordinary div; the element itself is only the material, absolutely
 * positioned behind the content:
 *
 *   <div class=lg-host>            <- layout (React handles this class fine)
 *     <liquid-glass variant .../>  <- material, absolute fill, pointer-events none
 *     <div class=lg-content>...</div>  <- the real content (clicks, focus, aria)
 *   </div>
 *
 * Content stays ordinary light-DOM children, so clicks, focus, roles and
 * accessible names are untouched. The canvas engine (and its 7.3 MB wasm) is
 * never requested — this always uses engine="html".
 */

type Variant = 'regular' | 'clear';
type Shape = 'capsule' | 'rect';
type Scheme = 'auto' | 'light' | 'dark';
type Host = 'column' | 'row' | 'auto' | 'inline';

export interface LiquidGlassProps {
  children?: React.ReactNode;
  variant?: Variant;
  shape?: Shape;
  radius?: number | string;
  tint?: string;
  scheme?: Scheme;
  /** Layout of the host/content pair. */
  host?: Host;
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Extra material class used on the host div when glass is disabled. */
  fallbackClassName?: string;
}

const CONTENT_CLASS: Record<Host, string> = {
  column: 'lg-content',
  auto: 'lg-content-auto',
  row: 'lg-content-row',
  inline: 'lg-content-inline',
};

const LiquidGlass: React.FC<LiquidGlassProps> = ({
  children,
  variant = 'regular',
  shape = 'capsule',
  radius,
  tint,
  scheme = 'auto',
  host = 'column',
  interactive = false,
  className,
  style,
  fallbackClassName,
}) => {
  if (!glassEnabled()) {
    return (
      <div className={[className, fallbackClassName].filter(Boolean).join(' ')} style={style}>
        {children}
      </div>
    );
  }

  return (
    <div className={className} style={style}>
      <liquid-glass
        variant={variant}
        shape={shape}
        radius={radius}
        tint={tint}
        scheme={scheme}
        interactive={interactive ? '' : undefined}
      />
      <div className={CONTENT_CLASS[host]}>{children}</div>
    </div>
  );
};

export default LiquidGlass;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'liquid-glass': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        variant?: string;
        shape?: string;
        radius?: number | string;
        tint?: string;
        scheme?: string;
        interactive?: string;
      };
    }
  }
}