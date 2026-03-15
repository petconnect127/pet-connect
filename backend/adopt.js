   let allPets = []; 

        document.addEventListener("DOMContentLoaded", async () => {
            const userId = localStorage.getItem("user_id");
            if(!userId){ window.location.href = "login.html"; return; }

            await initHeader(userId);
            await fetchPets();

            // Event Listeners for search
            document.getElementById("nameSearchInput").addEventListener("input", applyFilters);
            document.getElementById("locationSearchInput").addEventListener("input", applyFilters);
            document.getElementById("speciesFilter").addEventListener("change", applyFilters);
            
            document.getElementById("searchBtn").addEventListener("click", () => {
                document.getElementById("nameSearchInput").value = "";
                document.getElementById("locationSearchInput").value = "";
                document.getElementById("speciesFilter").value = "";
                renderGrid(allPets);
            });
        });

        async function initHeader(userId) {
            const { data: user } = await sb.from("animal_lover").select("animal_lover_name, photo_link").eq("animal_lover_id", userId).single();
            if (user) {
                const photoImg = document.getElementById("userProfilePhoto");
                const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
                photoImg.src = user.photo_link || fallback;
                photoImg.onerror = () => { photoImg.src = fallback; };
            }
            const { count } = await sb.from("notification").select("*",{ count:"exact", head:true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        async function fetchPets() {
            const { data: pets, error } = await sb.from("stray_animal").select("*").order('created_at', { ascending: false });
            if (error) {
                console.error("Fetch Error:", error);
                return;
            }
            allPets = pets;
            renderGrid(allPets);
        }

        function renderGrid(petsList) {
            const container = document.getElementById("petContainer");
            container.innerHTML = "";
            
            if(!petsList || petsList.length === 0) {
                container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #64748b; padding: 40px;">No pets found matching your criteria.</p>`;
                return;
            }

            petsList.forEach(pet => {
                const isAvailable = pet.status === "not adopted";
                const statusClass = isAvailable ? "available" : "adopted";
                const statusText = isAvailable ? "Available" : "Adopted";

                container.innerHTML += `
                    <div class="card">
                        <span class="status ${statusClass}">${statusText}</span>
                        <img src="${pet.stray_animal_photolink || 'https://via.placeholder.com/300'}" alt="${pet.animal_name}" style="width:100%; height:200px; object-fit:cover;">
                        
                        <div class="card-body" style="padding:15px; flex:1; display:flex; flex-direction:column;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                                <h3 style="margin:0; color:#333; font-size: 1.1rem;">${pet.animal_name}</h3>
                                <span class="species-badge">${pet.species}</span>
                            </div>

                            <div class="location-tag">
                                <i class="fa-solid fa-location-dot"></i> 
                                ${pet.animal_location_address || "Location TBD"}
                            </div>

                            <div class="pet-specs">
                                <span><i class="fa-solid fa-venus-mars"></i> ${pet.gender || 'N/A'}</span>
                                <span><i class="fa-solid fa-weight-hanging"></i> ${pet.weight ? pet.weight + 'kg' : 'N/A'}</span>
                            </div>

                            <p class="medical-preview">
                                ${pet.medical_history || "No medical history reported. Contact NGO for details."}
                            </p>

                            <button class="btn-green" style="width:100%; margin-top:auto;" onclick="viewDetails('${pet.stray_animal_id}')">View Details</button>
                        </div>
                    </div>
                `;
            });
        }

        function applyFilters() {
            const nameValue = document.getElementById("nameSearchInput").value.toLowerCase();
            const locationValue = document.getElementById("locationSearchInput").value.toLowerCase();
            const speciesValue = document.getElementById("speciesFilter").value;

            const filteredPets = allPets.filter(pet => {
                const matchesName = (pet.animal_name || "").toLowerCase().includes(nameValue);
                const matchesLocation = (pet.animal_location_address || "").toLowerCase().includes(locationValue);
                const matchesSpecies = (speciesValue === "" || pet.species === speciesValue);
                return matchesName && matchesLocation && matchesSpecies;
            });
            renderGrid(filteredPets);
        }

        function viewDetails(id) { window.location.href = "pet-details.html?id=" + id; }
        function logout() { localStorage.clear(); window.location.href = "login.html"; }
        function openNotifications() { window.location.href = "notification.html"; }