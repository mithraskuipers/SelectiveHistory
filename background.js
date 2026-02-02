async function getDomains() {
  return new Promise(resolve => {
    chrome.storage.sync.get(["domains"], data => {
      resolve(data.domains || []);
    });
  });
}

chrome.history.onVisited.addListener(async result => {
  const domains = await getDomains();

  try {
    const url = new URL(result.url);
    const hostname = url.hostname.toLowerCase();

    for (const domain of domains) {
      if (hostname.includes(domain.toLowerCase())) {
        chrome.history.deleteUrl({ url: result.url });
        console.log("[SelectiveHistory] Deleted:", result.url);
        break;
      }
    }
  } catch (e) {
    console.error("Error processing URL:", e);
  }
});
