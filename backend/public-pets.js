document.addEventListener("DOMContentLoaded", async () => {

  const { data:pets, error } = await sb
    .from("stray_animal_tbl")
    .select("*")
    .eq("stray_animal_status", "not adopted");

  if(error){
    console.error(error);
    return;
  }

  const grid = document.getElementById("petGrid");

  if(!pets || pets.length === 0){
    grid.innerHTML = "<p>No pets available right now.</p>";
    return;
  }

  pets.forEach(pet => {

    grid.innerHTML += `
      <div class="card">
        <h3>${pet.stray_animal_name}</h3>
        <p><strong>Breed:</strong> ${pet.stray_animal_breed}</p>
        <p><strong>Age:</strong> ${pet.stray_animal_age}</p>

        <div class="btn-group">
          <button class="view-btn" onclick="viewDetails('${pet.stray_animal_id}')">
            View Details
          </button>

          <button class="adopt-btn" onclick="adoptPet('${pet.stray_animal_id}')">
            Request Adopt
          </button>
        </div>
      </div>
    `;
  });

});

function viewDetails(id){
  window.location.href = "pet-details.html?id=" + id;
}

function adoptPet(id){
  window.location.href = "adopt.html?id=" + id;
}