 document.addEventListener("DOMContentLoaded", async () => {
            const ngoId = localStorage.getItem("ngo_id");
            const role = localStorage.getItem("role");

            if(!ngoId || role !== "ngo"){
                window.location.href="../login.html";
                return;
            }

            // Fetch NGO Profile for Sidebar
            const { data:ngo } = await sb.from("ngo").select("*").eq("ngo_id", ngoId).maybeSingle();
            if(ngo){
                document.getElementById("ngoName").innerText = ngo.ngo_name || "Pet NGO";
                document.getElementById("ngoEmail").innerText = ngo.ngo_email;
                const avatar = ngo.ngo_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name || 'NGO')}&background=3b82f6&color=fff`;
                document.getElementById("sidebarPhoto").src = avatar;
                document.getElementById("navProfilePhoto").src = avatar;
            }

            loadPets(ngoId);
        });

        async function loadPets(ngoId) {
            const { data:pets, error } = await sb
                .from("stray_animal")
                .select("*")
                .eq("ngo_id", ngoId)
                .order("created_at",{ascending:false});

            const grid = document.getElementById("petGrid");
            grid.innerHTML = "";

            if(error || !pets || pets.length === 0){
                grid.innerHTML = "<p style='color:#64748b'>No pets added yet. Click 'Add New Pet' to get started.</p>";
                return;
            }

            pets.forEach(p => {
                const isAdopted = p.status === "adopted";
                const badgeClass = isAdopted ? "status-adopted" : "status-available";
                const statusLabel = isAdopted ? "Adopted" : "Available";

                const card = document.createElement("div");
                card.className = "pet-card";
                card.innerHTML = `
                    <img class="pet-img" src="${p.stray_animal_photolink || 'https://via.placeholder.com/300'}" alt="${p.animal_name}">
                    <div class="pet-info">
                        <h3>${p.animal_name}</h3>
                        <p><b>Species:</b> ${p.species || '-'}</p>
                        <p><b>Breed:</b> ${p.breed || '-'}</p>
                        <p><b>Age:</b> ${p.age || '-'}</p>
                        <span class="status-badge ${badgeClass}">${statusLabel}</span>
                    </div>
                    <div class="card-actions">
                        <button class="action-btn btn-edit" onclick="editPet('${p.stray_animal_id}')">
                            <i class="fa-solid fa-pen-to-square"></i> Edit
                        </button>
                        <button class="action-btn btn-delete" onclick="deletePet('${p.stray_animal_id}')">
                            <i class="fa-solid fa-trash-can"></i> Delete
                        </button>
                    </div>
                `;
                grid.appendChild(card);
            });
        }

        function editPet(id) { window.location.href = "edit-pet.html?pet_id=" + id; }

        async function deletePet(id) {
            if(!confirm("Are you sure you want to remove this pet from the list?")) return;
            const { error } = await sb.from("stray_animal").delete().eq("stray_animal_id", id);
            if(error) alert("Error deleting pet");
            else location.reload();
        }

        function goTo(page) { window.location.href = page; }
        function logout() { localStorage.clear(); window.location.href = "./login.html"; }