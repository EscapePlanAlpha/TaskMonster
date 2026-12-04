const TAB_DEBOUNCE_MS = 400;

export function watchTabChanges(onSettled) {
  let timerId = null;
  const schedule = () => {
    if (timerId != null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      onSettled();
    }, TAB_DEBOUNCE_MS);
  };

  chrome.tabs.onActivated.addListener(() => {
    schedule();
  });

  chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
    if (!tab.active) {
      return;
    }
    if (!changeInfo.url && changeInfo.status !== "complete") {
      return;
    }
    schedule();
  });
}
