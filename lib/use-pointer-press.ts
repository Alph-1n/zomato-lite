"use client";

import { useState } from "react";

// Press feedback (scale 0.97) must respond to a real press, not to Enter or
// Space activating a button by keyboard - emil-design-eng's rule is that
// nothing animates on a keyboard action except colour. :active fires for
// both in some browsers, so this tracks pointer down/up explicitly instead
// and drives a data attribute the CSS keys off, leaving keyboard activation
// untouched.
export function usePointerPress() {
  const [pressed, setPressed] = useState(false);

  return {
    pressed,
    bind: {
      onPointerDown: () => setPressed(true),
      onPointerUp: () => setPressed(false),
      onPointerLeave: () => setPressed(false),
      onPointerCancel: () => setPressed(false),
    },
  };
}
