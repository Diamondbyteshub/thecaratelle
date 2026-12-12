
let allCards = [];
let members = [];
let categories = [];

const $ = id => document.getElementById(id);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function uniqueValues(values) {
  return [...new Set(values.filter(Boolean))].sort();
}

function addOptions(selectId, values) {
  const select = $(selectId);

  values.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

async function loadArchive() {
  try {
    const responses = await Promise.all([
  fetch("data/photocards.json?t=" + Date.now(), { cache: "no-store" }),
  fetch("data/members.json?t=" + Date.now(), { cache: "no-store" }),
  fetch("data/categories.json?t=" + Date.now(), { cache: "no-store" })
]);

    if (responses.some(response => !response.ok)) {
      throw new Error("Could not load database files.");
    }

    [allCards, members, categories] =
      await Promise.all(responses.map(response => response.json()));

    addOptions("memberFilter", members.map(m => m.name));
    addOptions("categoryFilter", categories.map(c => c.id));
    addOptions("albumFilter",
      uniqueValues(allCards.map(c => c.album)));
    addOptions("storeFilter",
      uniqueValues(allCards.map(c => c.store)));

    // Support direct links to individual members.
    const requestedMember =
      new URLSearchParams(window.location.search).get("member");

    if (requestedMember) {
      const member = members.find(m =>
        m.slug.toLowerCase() === requestedMember.toLowerCase() ||
        m.name.toLowerCase() === requestedMember.toLowerCase()
      );

      if (member) {
        $("memberFilter").value = member.name;
      }
    }

    renderCards();
  } catch (error) {
    console.error(error);
    $("resultCount").textContent = "Unable to load photocard database.";
  }
}

function renderCards() {
  const search = $("searchInput").value.toLowerCase().trim();
  const member = $("memberFilter").value;
  const category = $("categoryFilter").value;
  const album = $("albumFilter").value;
  const store = $("storeFilter").value;
  const sort = $("sortFilter").value;

  let filtered = allCards.filter(card => {
    const searchable = [
      card.card_id,
      card.members?.join(" "),
      card.era,
      card.album,
      card.category,
      card.subcategory,
      card.store,
      card.event,
      card.version,
      card.notes
    ].join(" ").toLowerCase();

    return (
      (!search || searchable.includes(search)) &&
      (!member || card.members?.includes(member)) &&
      (!category || card.category === category) &&
      (!album || card.album === album) &&
      (!store || card.store === store)
    );
  });

  if (sort === "newest") {
    filtered.sort((a, b) =>
      (b.release_year || 0) - (a.release_year || 0)
    );
  }

  if (sort === "oldest") {
    filtered.sort((a, b) =>
      (a.release_year || 0) - (b.release_year || 0)
    );
  }

  if (sort === "member") {
    filtered.sort((a, b) =>
      (a.members?.[0] || "").localeCompare(b.members?.[0] || "")
    );
  }

  if (sort === "album") {
    filtered.sort((a, b) =>
      (a.album || "").localeCompare(b.album || "")
    );
  }

  $("resultCount").textContent =
    `Showing ${filtered.length} of ${allCards.length} photocards`;

  $("emptyMessage").hidden = filtered.length !== 0;

  $("cardGrid").innerHTML = filtered.map(card => {
    const image = card.front_image
      ? `<img src="${escapeHTML(card.front_image)}"
           alt="${escapeHTML(card.card_id)}"
           loading="lazy"
           onerror="this.remove(); this.parentElement.innerHTML='<div class=\\'image-placeholder\\'>IMAGE NOT AVAILABLE</div>'">`
      : `<div class="image-placeholder">
           IMAGE NOT AVAILABLE<br>
           ADD PHOTO LATER
         </div>`;

    const categoryName =
      categories.find(c => c.id === card.category)?.name ||
      card.category || "Other";

    return `
      <a class="photo-card"
         href="card.html?id=${encodeURIComponent(card.card_id)}">

        <div class="photo-frame">
          ${image}
        </div>

        <div class="photo-info">
          <h3>${escapeHTML(card.members?.join(" + ") || "Group")}</h3>
          <p>${escapeHTML(card.album || "Unknown album")}</p>
          <p>${escapeHTML(card.store || card.subcategory || "Official")}</p>
          <span class="category-tag">
            ${escapeHTML(categoryName)}
          </span>
        </div>

      </a>
    `;
  }).join("");
}

[
  "searchInput",
  "memberFilter",
  "categoryFilter",
  "albumFilter",
  "storeFilter",
  "sortFilter"
].forEach(id => {
  $(id).addEventListener(
    id === "searchInput" ? "input" : "change",
    renderCards
  );
});

$("clearFilters").addEventListener("click", () => {
  $("searchInput").value = "";

  [
    "memberFilter",
    "categoryFilter",
    "albumFilter",
    "storeFilter"
  ].forEach(id => $(id).value = "");

  $("sortFilter").value = "newest";

  renderCards();
});

loadArchive();
