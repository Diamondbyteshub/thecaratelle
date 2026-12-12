
async function loadArchive() {
  try {
    const [membersResponse, categoriesResponse] =
      await Promise.all([
        fetch("data/members.json"),
        fetch("data/categories.json")
      ]);

    if (!membersResponse.ok || !categoriesResponse.ok) {
      throw new Error("Unable to load archive data.");
    }

    const members = await membersResponse.json();
    const categories = await categoriesResponse.json();

    document.getElementById("member-grid").innerHTML =
      members.map(member => `
        <div class="member-card"
             onclick="selectMember('${member.slug}')">
          <h3>${member.name}</h3>
          <p>VIEW COLLECTION →</p>
        </div>
      `).join("");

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

function selectMember(slug) {
  window.location.href =
    "photocards.html?member=" + encodeURIComponent(slug);
}
}

loadArchive();
