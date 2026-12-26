// Lets any form open the upgrade modal mounted in the dashboard layout
export const UPGRADE_EVENT = "monovox:upgrade";

export const openUpgradeModal = () =>
  window.dispatchEvent(new Event(UPGRADE_EVENT));
