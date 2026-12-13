
// =========================================
// SEVENTEEN PHOTOCARD ARCHIVE
// MEMBER PROFILE PAGE
// =========================================

const page = document.getElementById("member-page");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function normalise(value) {
  return String(value ?? "").trim().toLowerCase();
}

function cardBelongsToMember(card, member) {
  const cardMembers = Array.isArray(card.members)
    ? card.members
    : [];

  return cardMembers.some(name =>
    normalise(name) === normalise(member.name) ||
    normalise(name) === normalise(member.slug)
  );
}

function categoryName(categoryId, categories) {
  const category = categories.find(item =>
    item.id === categoryId
  );

  return category ? category.name : categoryId || "Other";
}

function showError(message) {
  page.innerHTML = `
    <section class="error-state">
      <h2>Member profile unavailable</h2>
      <p>${escapeHTML(message)}</p>
      <a class="text-link" href="index.html">Return to homepage</a>
    </section>
  `;
}

async function loadMemberProfile() {
  try {
    const params = new URLSearchParams(window.location.search);
    const requestedMember = normalise(params.get("member"));

    if (!requestedMember) {
      showError("No member was selected. Please return to the homepage and choose a member.");
      return;
    }

    const [membersResponse, cardsResponse, categoriesResponse] =
      await Promise.all([
        fetch("data/members.json"),
        fetch("data/photocards.json"),
        fetch("data/categories.json")
      ]);

    if (!membersResponse.ok || !cardsResponse.ok || !categoriesResponse.ok) {
      throw new Error("Unable to load the website database. Please check your data files.");
    }

    const [members, allCards, categories] = await Promise.all([
      membersResponse.json(),
      cardsResponse.json(),
      categoriesResponse.json()
    ]);

    const member = members.find(item =>
      normalise(item.slug) === requestedMember ||
      normalise(item.name) === requestedMember
    );

    if (!member) {
      showError("We couldn't find this member in the database.");
      return;
    }

    const memberCards = allCards.filter(card =>
      cardBelongsToMember(card, member)
    );

    const albums = [...new Set(
      memberCards
        .map(card => card.album || card.era)
        .filter(Boolean)
    )].sort();

    const eras = [...new Set(
      memberCards
        .map(card => card.era)
        .filter(Boolean)
    )].sort();

    const categoryCounts = categories
      .map(category => ({
        name: category.name,
        count: memberCards.filter(card =>
          card.category === category.id
        ).length
      }))
      .filter(item => item.count > 0);

    const recentCards = [...memberCards]
      .sort((a, b) =>
        Number(b.release_year || 0) - Number(a.release_year || 0)
      )
      .slice(0, 8);

    renderMemberProfile(
      member,
      memberCards,
      albums,
      eras,
      categoryCounts,
      recentCards
    );

  } catch (error) {
    console.error("Member profile error:", error);
    showError(error.message || "Something went wrong while loading this page.");
  }
}

function renderMemberProfile(
  member,
  cards,
  albums,
  eras,
  categoryCounts,
  recentCards
) {
  const imagePath = member.profile_image
    ? escapeHTML(member.profile_image)
    : "";

  const portrait = imagePath
    ? `
      <img
        class="member-portrait"
        src="${imagePath}"
        alt="${escapeHTML(member.name)}"
        onerror="this.outerHTML='<div class=&quot;member-portrait-placeholder&quot;>MEMBER PHOTO</div>'"
      >
    `
    : `
      <div class="member-portrait-placeholder">
        MEMBER PHOTO
      </div>
    `;

  const categoryHTML = categoryCounts.length
    ? categoryCounts.map(item => `
        <div class="breakdown-row">
          <span>${escapeHTML(item.name)}</span>
          <span>${item.count}</span>
        </div>
      `).join("")
    : `<p class="member-intro">No category records yet.</p>`;

  const albumHTML = albums.length
    ? albums.map(album => `
        <span class="album-tag">${escapeHTML(album)}</span>
      `).join("")
    : `<p class="member-intro">No album records yet.</p>`;

  const eraHTML = eras.length
    ? eras.map(era => `
        <span class="album-tag">${escapeHTML(era)}</span>
      `).join("")
    : `<p class="member-intro">No era records yet.</p>`;

  const previewHTML = recentCards.length
    ? recentCards.map(card => {
        const cardImage = card.front_image
          ? `
            <img
              src="${escapeHTML(card.front_image)}"
              alt="${escapeHTML(card.card_id)}"
              loading="lazy"
              onerror="this.outerHTML='<div class=&quot;preview-placeholder&quot;>IMAGE NOT AVAILABLE</div>'"
            >
          `
          : `<div class="preview-placeholder">IMAGE NOT AVAILABLE</div>`;

        return `
          <a class="preview-card"
             href="card.html?id=${encodeURIComponent(card.card_id)}">
            ${cardImage}
            <h3>${escapeHTML(card.card_id)}</h3>
            <p>${escapeHTML(card.album || card.era || "SEVENTEEN")}</p>
          </a>
        `;
      }).join("")
    : `<p class="member-intro">No photocards have been catalogued for this member yet.</p>`;

  page.innerHTML = `
    <div class="member-container">

      <div class="member-breadcrumb">
        <a href="index.html">HOME</a>
        &nbsp; / &nbsp;
        <a href="photocards.html">COLLECTION</a>
        &nbsp; / &nbsp;
        ${escapeHTML(member.name.toUpperCase())}
      </div>

      <section class="member-hero">
        <div>
          ${portrait}
        </div>

        <div class="member-description">
          <div class="member-kicker">SEVENTEEN · MEMBER ARCHIVE</div>

          <h1 class="member-name">
            ${escapeHTML(member.name)}
          </h1>

          <p class="member-intro">
            Explore the catalogued photocard collection of
            ${escapeHTML(member.name)}, including albums,
            pre-order benefits, lucky draws and special releases.
          </p>

          <div class="member-number">
            MEMBER ${escapeHTML(member.id)}
          </div>

          <div class="member-actions">
            <a class="member-button primary"
               href="photocards.html?member=${encodeURIComponent(member.slug)}">
              VIEW ALL PHOTOCARDS
            </a>

            <a class="member-button"
               href="index.html">
              ALL MEMBERS
            </a>
          </div>
        </div>
      </section>

      <section class="member-section">
        <div class="section-heading">
          <h2>Collection Overview</h2>
          <span>01 / STATISTICS</span>
        </div>

        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-number">${cards.length}</span>
            <span class="stat-label">Total Photocards</span>
          </div>

          <div class="stat-item">
            <span class="stat-number">${albums.length}</span>
            <span class="stat-label">Albums / Releases</span>
          </div>

          <div class="stat-item">
            <span class="stat-number">${eras.length}</span>
            <span class="stat-label">Eras</span>
          </div>
        </div>
      </section>

      <section class="member-section">
        <div class="section-heading">
          <h2>Category Breakdown</h2>
          <span>02 / CATEGORIES</span>
        </div>

        <div class="breakdown-list">
          ${categoryHTML}
        </div>
      </section>

      <section class="member-section">
        <div class="section-heading">
          <h2>Albums & Releases</h2>
          <span>03 / ALBUMS</span>
        </div>

        <div class="album-list">
          ${albumHTML}
        </div>
      </section>

      <section class="member-section">
        <div class="section-heading">
          <h2>Era Index</h2>
          <span>04 / ERAS</span>
        </div>

        <div class="album-list">
          ${eraHTML}
        </div>
      </section>

      <section class="member-section">
        <div class="section-heading">
          <h2>Collection Highlights</h2>
          <span>05 / PHOTOCARDS</span>
        </div>

        <div class="card-grid">
          ${previewHTML}
        </div>

        <p style="margin-top:30px;">
          <a class="text-link"
             href="photocards.html?member=${encodeURIComponent(member.slug)}">
            EXPLORE THE COMPLETE COLLECTION →
          </a>
        </p>
      </section>

    </div>
  `;

  document.title =
    `${member.name} | SEVENTEEN Photocard Archive`;
}

loadMemberProfile();
