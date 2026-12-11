import { startSession } from "../core/session.js";
import { renderHub } from "./hub.js";
import { renderThema } from "./thema.js";
import { showWelcome, showUnavailable } from "./messages.js";
import { runPage } from "./startup.js";

await runPage(async () => {
  const params = new URLSearchParams(location.search);
  const session = await startSession(location.search);
  if (!session.profile) await showWelcome(session);
  else if (params.get("view") === "hub") renderHub(session, params.get("fach"));
  else if (params.get("view") === "thema") await renderThema(session, params.get("modul"));
  else showUnavailable(session);
});
