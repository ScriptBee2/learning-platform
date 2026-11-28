const STARTUP_FAILED = "Die Seite konnte nicht geladen werden. Bitte später noch einmal versuchen. · The page could not be loaded. Please try again later.";

export async function runPage(start) {
  try {
    await start();
  } catch (error) {
    document.body.className = "page page--hub";
    document.body.innerHTML = '<header class="hero"><p class="hero__subtitle"></p></header>';
    document.body.querySelector(".hero__subtitle").textContent = STARTUP_FAILED;
    document.body.hidden = false;
    throw error;
  }
}
