// Sem později dáš veřejnou URL backendu, např. "https://tvuj-backend.example.com"
const API_BASE_URL = "http://localhost:3000";

const tbody = document.getElementById("punishmentsBody");
const searchInput = document.getElementById("searchInput");

let allRows = [];

// Ukázková data pro první lokální otevření stránky, než napojíš backend
const fallbackSampleData = [
    {
        id: 1,
        player: "Steve",
        type: "BAN",
        reason: "Xray",
        durationText: "7d",
        createdAt: Date.now() - 2 * 86400_000,
        expiresAt: Date.now() + 5 * 86400_000,
        revoked: false
    },
    {
        id: 2,
        player: "Alex",
        type: "MUTE",
        reason: "Spam v chatu",
        durationText: "2h",
        createdAt: Date.now() - 5 * 86400_000,
        expiresAt: Date.now() - 4.9 * 86400_000,
        revoked: false
    },
    {
        id: 3,
        player: "Steve",
        type: "WARN",
        reason: "Nevhodné chování",
        durationText: "Trvalé / jednorázové",
        createdAt: Date.now() - 86400_000,
        expiresAt: null,
        revoked: true
    }
];

function formatDate(ms) {
    if (!ms) return "-";
    return new Date(ms).toLocaleString("cs-CZ", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function getStatusInfo(row) {
    if (row.revoked) {
        return { label: "Zrušeno", cls: "status-revoked" };
    }
    if (row.expiresAt && Date.now() >= row.expiresAt) {
        return { label: "Vypršelo", cls: "status-expired" };
    }
    return { label: "Aktivní", cls: "status-active" };
}

function escapeHtml(str) {
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function escapeAttr(str) {
    return escapeHtml(str).replaceAll("'", "&#39;");
}

function createPlayerHeadHtml(playerName) {
    const cleanName = (playerName || "Steve").trim() || "Steve";
    const safeUrlName = encodeURIComponent(cleanName);
    const safeAlt = escapeAttr(`Hlava hráče ${cleanName}`);
    const fallbackUrl = "https://mc-heads.net/avatar/MHF_Steve/32";

    return `<img src="https://mc-heads.net/avatar/${safeUrlName}/32" alt="${safeAlt}" width="28" height="28" loading="lazy" class="player-head" onerror="this.onerror=null;this.src='${fallbackUrl}';">`;
}

function renderTable(filterText = "") {
    const q = filterText.trim().toLowerCase();
    const filtered = q
        ? allRows.filter((r) => (r.player || "").toLowerCase().includes(q))
        : allRows;

    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="5" class="empty">Žádné záznamy neodpovídají filtru.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered
        .map((row) => {
            const st = getStatusInfo(row);
            const playerName = row.player || "Neznámý";
            const typeLabel = row.type || "TREST";
            const typeCls = `type-${String(typeLabel).toLowerCase()}`;

            return `
        <tr>
          <td>
            <div class="player-cell">
              ${createPlayerHeadHtml(playerName)}
              <span>${escapeHtml(playerName)}</span>
              <span class="badge ${escapeAttr(typeCls)}">${escapeHtml(typeLabel)}</span>
            </div>
          </td>
          <td>${escapeHtml(row.reason || "-")}</td>
          <td>${escapeHtml(row.durationText || "-")}</td>
          <td>${escapeHtml(formatDate(row.createdAt))}</td>
          <td><span class="badge ${escapeAttr(st.cls)}">${escapeHtml(st.label)}</span></td>
        </tr>
      `;
        })
        .join("");
}

async function loadPunishments() {
    if (!API_BASE_URL) {
        allRows = fallbackSampleData;
        renderTable(searchInput.value);
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/api/punishments`, { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        allRows = Array.isArray(data) ? data : [];
        renderTable(searchInput.value);
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="5" class="empty">Nepodařilo se načíst tresty ze serveru.</td></tr>`;
    }
}

searchInput.addEventListener("input", () => renderTable(searchInput.value));

loadPunishments();
setInterval(loadPunishments, 15000);
