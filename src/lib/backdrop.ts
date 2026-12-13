/**
 * Inputs the page backdrop reads every frame. Plain mutable values (not React
 * state) so scroll-driven components can steer the camera without re-renders.
 */
export const backdrop = {
  /** Sideways camera offset in world units — the horizontal rail strafes it. */
  lateral: 0,
};
