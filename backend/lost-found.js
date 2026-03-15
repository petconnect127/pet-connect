   let allMissingPets = []; 
        const currentUserId = localStorage.getItem("user_id");

        document.addEventListener("DOMContentLoaded", async () => {
            if (!currentUserId) { window.location.href = "login.html"; return; }
            
            await initHeader(currentUserId);
            await fetchMissingPets();

            // Search Event Listeners
            document.getElementById("nameSearchInput").addEventListener("input", applyFilters);
            document.getElementById("locationSearchInput").addEventListener("input", applyFilters);
            document.getElementById("speciesFilter").addEventListener("change", applyFilters);
            
            document.getElementById("clearBtn").addEventListener("click", () => {
                document.getElementById("nameSearchInput").value = "";
                document.getElementById("locationSearchInput").value = "";
                document.getElementById("speciesFilter").value = "";
                renderGrid(allMissingPets);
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

        async function fetchMissingPets() {
            const { data, error } = await sb.from("missing_animal").select("*").order('report_date', { ascending: false });
            if (error) { console.error("Error fetching pets:", error); return; }
            allMissingPets = data;
            renderGrid(allMissingPets);
        }

        function renderGrid(petsList) {
            const grid = document.getElementById("petGrid");
            grid.innerHTML = "";

            if (petsList.length === 0) {
                grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 60px; color: #94a3b8;">No reports found matching your search.</p>`;
                return;
            }

            petsList.forEach(pet => {
                const statusClass = pet.status === 'found' ? 'status-found' : 'status-missing';
                const statusText = pet.status === 'found' ? 'Found' : 'Still Missing';

                grid.innerHTML += `
                    <div class="card">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                        <img src="${pet.photo_link || 'https://via.placeholder.com/300?text=Missing+Pet'}" 
                             style="width:100%; height:220px; object-fit:cover;"
                             onerror="this.src='https://via.placeholder.com/300?text=No+Image';">
                        
                        <div style="padding: 18px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                                <h3 style="margin: 0; color: #1e293b; font-size: 1.1rem;">${pet.animal_name}</h3>
                                <span style="font-size: 10px; background: #f1f5f9; padding: 2px 8px; border-radius: 4px; font-weight: bold;">${pet.species}</span>
                            </div>
                            
                            <p style="font-size: 13px; color: #64748b; margin: 5px 0;">
                                <i class="fa-solid fa-location-dot" style="color: #ef4444;"></i> ${pet.lost_location}
                            </p>
                            
                            ${pet.wearing ? `<span class="wearing-tag"><i class="fa-solid fa-tag"></i> Wearing: ${pet.wearing}</span>` : ''}
                            
                            <button onclick="viewDetails('${pet.missing_animal_id}')" 
                                    style="width:100%; margin-top:15px; padding: 12px; background: #3b82f6; color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: 0.3s;">
                                View Details & Contact
                            </button>
                        </div>
                    </div>
                `;
            });
        }

        function applyFilters() {
            const nameVal = document.getElementById("nameSearchInput").value.toLowerCase();
            const locVal = document.getElementById("locationSearchInput").value.toLowerCase();
            const speciesVal = document.getElementById("speciesFilter").value;

            const filtered = allMissingPets.filter(pet => {
                const matchesName = (pet.animal_name || "").toLowerCase().includes(nameVal);
                const matchesLoc = (pet.lost_location || "").toLowerCase().includes(locVal);
                const matchesSpecies = speciesVal === "" || pet.species === speciesVal;
                return matchesName && matchesLoc && matchesSpecies;
            });
            renderGrid(filtered);
        }

        function viewDetails(id) { window.location.href = "missing-details.html?id=" + id; }
        function logout() { localStorage.clear(); window.location.href = "login.html"; }
        function openNotifications() { window.location.href="notification.html"; }