
function safe(value) {
  return String(value ?? "Not recorded")
    .replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
}

async function loadCard() {
  const container = document.getElementById("cardDetails");
  const id = new URLSearchParams(location.search).get("id");

  try {
    const response = await fetch("data/photocards.json?t=" + Date.now(), {
  cache: "no-store"
});
    if (!response.ok) throw new Error("Database unavailable.");

    const cards = await response.json();
    const card = cards.find(item => item.card_id === id);

    if (!card) {
      container.textContent = "Photocard not found.";
      return;
    }

    const image = path => path
      ? `<img class="detail-image" src="${safe(path)}" alt="Photocard image">`
      : `<div class="detail-image image-placeholder">IMAGE NOT AVAILABLE</div>`;

    const fields = [
      ["Card ID", card.card_id],
      ["Member(s)", card.members?.join(" + ")],
      ["Era", card.era],
      ["Album", card.album],
      ["Category", card.category],
      ["Subcategory", card.subcategory],
      ["Store", card.store],
      ["Event", card.event],
      ["Version", card.version],
      ["Release year", card.release_year],
      ["Verification", card.verification],
      ["Notes", card.notes]
    ];

    container.innerHTML = `
      <div class="page-heading" style="margin-top:30px">
        <p class="eyebrow">PHOTOCARD REFERENCE</p>
        <h1>${safe(card.card_id)}</h1>
      </div>

      <div class="detail-layout">
        <div>
          <h3 style="margin-bottom:12px">Front</h3>
          ${image(card.front_image)}
          <h3 style="margin:25px 0 12px">Back</h3>
          ${image(card.back_image)}
        </div>

        <div class="detail-info">
          <h2>Card Information</h2>
          ${fields.map(([label, value]) => `
            <p><strong>${safe(label)}</strong>${safe(value)}</p>
          `).join("")}

          ${card.source_url ? `
            <p><strong>Source</strong>
              <a href="${safe(card.source_url)}"
                 target="_blank" rel="noopener noreferrer">
                Original reference
              </a>
            </p>
          ` : ""}
        </div>
      </div>
    `;
  } catch (error) {
    console.error(error);
    container.textContent = "Unable to load photocard details.";
  }
}

loadCard();
