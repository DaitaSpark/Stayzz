/** Routes that hide the bottom tab bar (full-screen flows and pages with their own sticky bar). */
const NO_TAB_BAR = [/^\/report/, /^\/onboarding/, /^\/room\//, /^\/compare/];

export function shouldHideTabBar(pathname: string): boolean {
  return NO_TAB_BAR.some((re) => re.test(pathname));
}
