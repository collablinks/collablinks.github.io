/* =====================================================================
   ✏️  YOUR BUTTON LINKS
   ---------------------------------------------------------------------
   1. Delete the old link between the quotes " " and paste your own.
   2. Keep the quotes and the comma at the end of each line.
   3. Click the green "Commit changes" button. Your site updates in a
      few minutes.
   ===================================================================== */

var MY_LINKS = {

  // ----- Platform links (not on the page right now) -----
  twitch:     "https://www.twitch.tv/real_jsn",
  youtube:    "https://www.youtube.com/@real_jsn",
  tiktok:     "https://www.tiktok.com/@real.jsn",
  kick:       "https://kick.com/real-jsn",

  // ----- Trading buttons -----
  blackCrown: "https://register.blackcrownmarkets.com/register?ibid=639373",                         // "Open an account" button
  rolex:      "https://www.blackcrownmarkets.com/win-a-rolex?code=RXWVET",  // "Enter now" button
  festx:      "https://www.tradewithfestx.com/app/account/sign-up?ref=jas639373",                            // "Start trading" button

};

/* =====================================================================
   ⏰  WHEN THE ROLEX COMPETITION CLOSES
   ---------------------------------------------------------------------
   The last minute people can enter, in South African time.
   Write it as year-month-day hour:minute.
   After this minute the Rolex disappears by itself and the page shows
   only Black Crown and FestX.
   ===================================================================== */

var ROLEX_CLOSES = "2027-01-31 23:59";

/* ---------------- Don't change anything below this line ---------------- */
(function () {
  function fill() {
    var buttons = document.querySelectorAll("[data-link]");
    for (var i = 0; i < buttons.length; i++) {
      var url = MY_LINKS[buttons[i].getAttribute("data-link")];
      if (!url) continue;
      url = String(url).trim();
      if (!/^[a-z]+:\/\//i.test(url)) url = "https://" + url; // fixes links pasted without https://
      buttons[i].href = url;
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill); else fill();
})();
