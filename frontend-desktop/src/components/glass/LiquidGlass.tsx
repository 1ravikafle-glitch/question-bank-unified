import React from 'react';
import '@shayxo.dev/liquidglass';
import { glassEnabled } from '@/config/glass';

/**
 * Thin typed wrapper around the framework-agnostic <liquid-glass> element
 * (the Liquid Glass web component). Content stays ordinary light-DOM children:
 * clicks, focus, roles and accessible names are untouched — the glass is drawn
 * behind them in the element's shadow root and never takes pointer events.
 *
 * React 18 sets attributes (not properties) on custom elements, which is all the
 * HTML engine needs. The canvas engine (and its 7.3 MB wasm) is intentionally
 * never requested here.
 */

type Variant = 'regular' | 'clear';
type Shape = 'capsule' | 'rect';
type Scheme = 'auto' | 'light' | 'dark';
type Engine = 'html' | 'canvas';
type Lensing = 'auto' | 'off';

export interface LiquidGlassProps {
  children?: React.ReactNode;
  variant?: Variant;
  shape?: Shape;
  radius?: number | string;
  tint?: string;
  scheme?: Scheme;
  engine?: Engine;
  lensing?: Lensing;
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Extra fallback material class/style used when glass is disabled. */
  fallbackClassName?: string;
}

const LiquidGlass: React.FC<LiquidGlassProps> = ({
  children,
  variant = 'regular',
  shape = 'capsule',
  radius,
  tint,
  scheme = 'auto',
  engine = 'html',
  lensing = 'auto',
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
    <liquid-glass
      variant={variant}
      shape={shape}
      radius={radius}
      tint={tint}
      scheme={scheme}
      engine={engine}
      lensing={lensing}
      interactive={interactive ? '' : undefined}
      className={className}
      style={style}
    >
      {children}
    </liquid-glass>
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
        engine?: string;
        lensing?: string;
        interactive?: string;
      };
    }
  }
}