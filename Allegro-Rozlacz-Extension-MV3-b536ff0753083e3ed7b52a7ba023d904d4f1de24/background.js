const SCRIPT_ID = "allegro-rozlacz-v2";

function isUserScriptsAvailable() {
  try {
    chrome.userScripts.getScripts();
    return true;
  } catch {
    return false;
  }
}

async function registerUserScript() {
  if (!isUserScriptsAvailable()) {
    console.warn(
      "chrome.userScripts unavailable — enable 'Allow User Scripts' on this extension's Details page (chrome://extensions), then reload the extension."
    );
    return;
  }

  await chrome.userScripts.unregister({ ids: [SCRIPT_ID] }).catch(() => {});

  await chrome.userScripts.register([
    {
      id: SCRIPT_ID,
      matches: [
        "https://allegro.pl/kategoria/*",
        "https://allegro.pl/listing*",
      ],
      js: [{ file: "AllegroRozlaczV2.js" }],
      world: "MAIN",
      runAt: "document_idle",
    },
  ]);
}

chrome.runtime.onInstalled.addListener(() => {
  registerUserScript();
});

chrome.runtime.onStartup.addListener(() => {
  registerUserScript();
});

registerUserScript();
