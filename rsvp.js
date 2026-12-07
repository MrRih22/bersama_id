(function () {
    const SUPABASE_URL = "https://ppmudznnreyzyplanhrh.supabase.co";
    const SUPABASE_ANON_KEY = "sb_publishable_pygI5xe3jFscS5c8TTvZFQ_pUwYSetT";
    const INVITATION_SLUG = "spesial-04-klien";

    const API_ENDPOINT = SUPABASE_URL + "/rest/v1/rsvp_ucapan";
    const HEADERS = {
        "apikey": SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
    };

    const styleEl = document.createElement("style");
    styleEl.textContent = [
        "#ucapan, #ucapan .e-con-inner, #ucapan .e-con-full, #ucapan .elementor-widget-container, .rsvp-card { pointer-events: auto !important; position: relative !important; z-index: 9999 !important; }",
        ".rsvp-card .rsvp-input, .rsvp-card .rsvp-textarea { background-color: rgba(255,255,255,0.96) !important; color: #111827 !important; border: 1px solid rgba(0,0,0,0.25) !important; }",
        ".rsvp-card .rsvp-input::placeholder, .rsvp-card .rsvp-textarea::placeholder { color: #6b7280 !important; opacity: 1 !important; }",
        ".rsvp-card .rsvp-presence-label { color: #ffffff !important; text-shadow: 0 1px 3px rgba(0,0,0,0.75); font-weight: 600 !important; }",
        ".rsvp-card .rsvp-pills { position: relative !important; z-index: 99999 !important; pointer-events: auto !important; }",
        ".rsvp-card .rsvp-pill { position: relative !important; z-index: 99999 !important; pointer-events: auto !important; cursor: pointer !important; font-weight: 600 !important; }",
        ".rsvp-card .rsvp-pill * { pointer-events: none !important; }",
        ".rsvp-card .rsvp-list { list-style: none !important; padding: 0 !important; margin-top: 16px !important; display: flex; flex-direction: column; gap: 10px; }",
        ".rsvp-card .rsvp-item { background-color: rgba(255,255,255,0.96) !important; color: #1f2937 !important; padding: 12px 14px !important; border-radius: 10px !important; box-shadow: 0 2px 8px rgba(0,0,0,0.22) !important; text-align: left !important; }",
        ".rsvp-card .rsvp-name { color: #111827 !important; font-weight: 700 !important; font-size: 14px !important; }",
        ".rsvp-card .rsvp-time { color: #6b7280 !important; font-size: 11px !important; margin: 2px 0 6px 0 !important; }",
        ".rsvp-card .rsvp-text { color: #1f2937 !important; font-size: 13.5px !important; line-height: 1.5 !important; word-break: break-word; }",
        "#custom-rsvp-live { background-color: rgba(255,255,255,0.96); padding: 8px 12px; border-radius: 8px; margin-top: 10px; font-weight: 600; display: none; }"
    ].join("\n");
    document.head.appendChild(styleEl);

    let selectedPresence = "Hadir";

    function updatePillVisuals(activeChoice) {
        selectedPresence = activeChoice;
        document.querySelectorAll(".rsvp-card .rsvp-pill, #custom-rsvp-pills button, #btn-hadir, #btn-tidak").forEach(function (btn) {
            const rawText = (btn.getAttribute("data-choice") || btn.getAttribute("data-rsvp-pill") || btn.id || btn.textContent || "").toLowerCase();
            const isTidakBtn = rawText.indexOf("tidak") !== -1;
            const isSelected = (activeChoice === "Tidak Hadir" && isTidakBtn) || (activeChoice === "Hadir" && !isTidakBtn);

            btn.setAttribute("data-active", isSelected ? "1" : "0");

            if (isSelected && activeChoice === "Hadir") {
                btn.style.setProperty("background", "#2FAE4F", "important");
                btn.style.setProperty("border-color", "#2FAE4F", "important");
                btn.style.setProperty("color", "#ffffff", "important");
            } else if (isSelected && activeChoice === "Tidak Hadir") {
                btn.style.setProperty("background", "#F20D16", "important");
                btn.style.setProperty("border-color", "#F20D16", "important");
                btn.style.setProperty("color", "#ffffff", "important");
            } else {
                btn.style.setProperty("background", "rgba(255, 255, 255, 0.95)", "important");
                btn.style.setProperty("border-color", "rgba(0, 0, 0, 0.2)", "important");
                btn.style.setProperty("color", "#111827", "important");
            }
        });
    }

    updatePillVisuals("Hadir");

    const urlParams = new URLSearchParams(window.location.search);
    const guestTo = urlParams.get("to") || urlParams.get("kepada");
    const nameInputInit = document.getElementById("custom-rsvp-name") || document.querySelector(".rsvp-input");
    if (guestTo && nameInputInit && !nameInputInit.value) {
        nameInputInit.value = guestTo;
    }

    function escapeHTML(str) {
        const div = document.createElement("div");
        div.textContent = String(str);
        return div.innerHTML;
    }

    function formatDate(isoString) {
        const d = isoString ? new Date(isoString) : new Date();
        const pad = function (n) { return String(n).padStart(2, "0"); };
        return pad(d.getDate()) + "-" + pad(d.getMonth() + 1) + "-" + d.getFullYear() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    }

    function showFeedback(text, isError) {
        const liveEl = document.getElementById("custom-rsvp-live") || document.querySelector(".rsvp-live");
        if (!liveEl) return;
        liveEl.style.display = "block";
        liveEl.style.color = isError ? "#F20D16" : "#15803d";
        liveEl.textContent = text;
        setTimeout(function () {
            liveEl.textContent = "";
            liveEl.style.display = "none";
        }, 4000);
    }

    async function fetchComments() {
        try {
            const url = API_ENDPOINT + "?slug=eq." + encodeURIComponent(INVITATION_SLUG) + "&select=*&order=created_at.desc";
            const res = await fetch(url, { headers: HEADERS });
            if (!res.ok) return;
            const data = await res.json();

            const listEl = document.getElementById("custom-rsvp-list") || document.querySelector(".rsvp-list");
            const avaEl = document.querySelector(".rsvp-ava-template");
            const avaTemplate = avaEl ? avaEl.innerHTML : "";

            if (listEl) {
                listEl.innerHTML = "";
                data.forEach(function (item) {
                    const isHadir = item.presence === "Hadir";
                    const badgeBg = isHadir ? "#2FAE4F" : "#F20D16";
                    const icon = isHadir ? "✓" : "✕";
                    const li = document.createElement("li");
                    li.className = "rsvp-item";
                    li.innerHTML =
                        '<div class="rsvp-ava" aria-hidden="true">' + avaTemplate + '</div>' +
                        '<div class="rsvp-body">' +
                            '<div class="rsvp-head">' +
                                '<span class="rsvp-name">' + escapeHTML(item.name) + '</span>' +
                                '<span style="background:' + badgeBg + ';color:#fff;font-size:10px;padding:2px 8px;border-radius:10px;margin-left:6px;display:inline-block;font-weight:600;">' +
                                    icon + ' ' + escapeHTML(item.presence) +
                                '</span>' +
                            '</div>' +
                            '<div class="rsvp-time">' + escapeHTML(formatDate(item.created_at)) + '</div>' +
                            '<div class="rsvp-text">' + escapeHTML(item.message) + '</div>' +
                        '</div>';
                    listEl.appendChild(li);
                });
            }

            const statHadir = document.querySelector('[data-rsvp-stat="hadir"]');
            const statTidak = document.querySelector('[data-rsvp-stat="tidak"]');
            if (statHadir) statHadir.textContent = data.filter(function (i) { return i.presence === "Hadir"; }).length;
            if (statTidak) statTidak.textContent = data.filter(function (i) { return i.presence === "Tidak Hadir"; }).length;
        } catch (err) {
            console.error("Gagal memuat ucapan:", err);
        }
    }

    document.addEventListener("click", async function (e) {
        const pillBtn = e.target.closest(".rsvp-card .rsvp-pill, #custom-rsvp-pills button, #btn-hadir, #btn-tidak");
        if (pillBtn) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            const raw = (pillBtn.getAttribute("data-choice") || pillBtn.getAttribute("data-rsvp-pill") || pillBtn.id || pillBtn.textContent || "").toLowerCase();
            updatePillVisuals(raw.indexOf("tidak") !== -1 ? "Tidak Hadir" : "Hadir");
            return;
        }

        const sendBtn = e.target.closest("#custom-rsvp-send, .rsvp-send");
        if (sendBtn) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();

            const nameInput = document.getElementById("custom-rsvp-name") || document.querySelector(".rsvp-input");
            const msgInput = document.getElementById("custom-rsvp-message") || document.querySelector(".rsvp-textarea");
            const errName = document.getElementById("err-rsvp-name");
            const errMsg = document.getElementById("err-rsvp-message");

            const name = nameInput ? nameInput.value.trim() : "";
            const message = msgInput ? msgInput.value.trim() : "";

            if (errName) errName.style.display = name ? "none" : "block";
            if (errMsg) errMsg.style.display = message ? "none" : "block";

            if (!name || !message) {
                showFeedback("Mohon lengkapi Nama dan Ucapan terlebih dahulu.", true);
                return;
            }

            sendBtn.disabled = true;
            const origText = sendBtn.textContent;
            sendBtn.textContent = "Mengirim...";

            try {
                const res = await fetch(API_ENDPOINT, {
                    method: "POST",
                    headers: Object.assign({}, HEADERS, { "Prefer": "return=representation" }),
                    body: JSON.stringify({
                        slug: INVITATION_SLUG,
                        name: name,
                        message: message,
                        presence: selectedPresence
                    })
                });

                if (!res.ok) {
                    const errDetail = await res.text();
                    throw new Error("HTTP " + res.status + ": " + errDetail);
                }

                if (msgInput) msgInput.value = "";
                if (!guestTo && nameInput) nameInput.value = "";

                showFeedback("Terima kasih, ucapan kamu sudah terkirim.", false);
                await fetchComments();
            } catch (err) {
                console.error("Error kirim RSVP:", err);
                showFeedback("Gagal mengirim ucapan: " + err.message, true);
            } finally {
                sendBtn.disabled = false;
                sendBtn.textContent = origText;
            }
        }
    }, true);

    fetchComments();
    setInterval(fetchComments, 15000);
})();
