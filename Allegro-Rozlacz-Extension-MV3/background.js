const SCRIPT_ID = "allegro-rozlacz-v2";

function isUserScriptsAvailable() {
  try {
    chrome.userScripts.getScripts();
    return true;
  } catch {
    return false;
  }
}

async function loadWrappedScript() {
  const url = chrome.runtime.getURL("AllegroRozlaczV2.js");
  const res = await fetch(url);
  const source = await res.text();
  // Tampermonkey wraps userscripts in an implicit function, so a bare
  // top-level `return;` (used by the captcha-solver block) is valid there.
  // chrome.userScripts injects plain scripts, where that would be a
  // SyntaxError — so wrap it the same way here instead of editing the file.
  return `(function(){\n${source}\n})();`;
}

let _registerInFlight = null;

// Serialized so overlapping triggers (top-level call + onInstalled/onStartup
// firing close together) can't interleave their unregister/register steps
// and race into a "Duplicate script ID" error.
function registerUserScript() {
  if (_registerInFlight) return _registerInFlight;
  _registerInFlight = (async () => {
    if (!isUserScriptsAvailable()) {
      console.warn(
        "chrome.userScripts unavailable — enable 'Allow User Scripts' on this extension's Details page (chrome://extensions), then reload the extension."
      );
      return;
    }

    const code = await loadWrappedScript();

    await chrome.userScripts.unregister({ ids: [SCRIPT_ID] }).catch(() => {});

    await chrome.userScripts.register([
      {
        id: SCRIPT_ID,
        matches: [
          "https://allegro.pl/kategoria/*",
          "https://allegro.pl/listing*",
          "https://geo.captcha-delivery.com/captcha/*",
        ],
        js: [{ code }],
        world: "MAIN",
        runAt: "document_idle",
      },
    ]);
  })().finally(() => {
    _registerInFlight = null;
  });
  return _registerInFlight;
}

chrome.runtime.onInstalled.addListener(() => {
  registerUserScript();
});

chrome.runtime.onStartup.addListener(() => {
  registerUserScript();
});

registerUserScript();
