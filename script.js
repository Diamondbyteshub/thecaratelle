
async function loadArchive() {
  try {
    const [membersResponse, categoriesResponse] = await Promise.all([
      fetch("data/members.json"),
      fetch("data/categories.json")
    ]);

    if (!membersResponse.ok || !categoriesResponse.ok) {
      throw new Error("Unable to load archive data.");
    }

    const members = await membersResponse.json();
    const categories = await categoriesResponse.json();

    // Display all 13 member portraits
    document.getElementById("member-grid").innerHTML =
      members.map(member => `
        <a class="member-card"
           href="member.html?member=${encodeURIComponent(member.slug)}">

          <div class="member-image">
            <img
              src="${member.profile_image}"
              alt="${member.name}"
              loading="lazy"
              onerror="this.style.display='none';"
            >
          </div>

          <div class="member-info">
            <h3>${member.name}</h3>
            <p>VIEW PROFILE →</p>
          </div>

        </a>
      `).join("");

    // Display collection categories
    document.getElementById("category-grid").innerHTML =
      categories.map(category => `
        <div class="category-card">
          ${category.name}
        </div>
      `).join("");

  } catch (error) {
    console.error(error);

    document.getElementById("member-grid").textContent =
      "Unable to load members. Please check your database files.";
  }
}

loadArchive();
