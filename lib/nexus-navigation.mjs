const GESTURE_THRESHOLD = 36;
const EDGE_TOLERANCE = 2;

/**
 * 将滚轮或触摸位移转换为站点切换方向。
 * 正数前往下一站，负数返回上一站，微小位移忽略。
 */
export function getScrollDirection(delta) {
  if (Math.abs(delta) < GESTURE_THRESHOLD) return 0;
  return delta > 0 ? 1 : -1;
}

/**
 * HUD 正文能继续滚动时优先阅读正文，到达边界后才允许切换空间站。
 */
export function canNavigateFromScroll(element, direction) {
  if (!element) return true;
  if (element.scrollHeight <= element.clientHeight + EDGE_TOLERANCE) return true;
  if (direction > 0) {
    return element.scrollTop + element.clientHeight >= element.scrollHeight - EDGE_TOLERANCE;
  }
  return element.scrollTop <= EDGE_TOLERANCE;
}
