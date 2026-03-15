  document.addEventListener("DOMContentLoaded", async () => {
            const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");
            if(!userId){ window.location.href = "login.html"; return; }
            await initHeader(userId);
            await fetchMyAdoptions(userId);
        });

        async function initHeader(userId) {
            const { data: user } = await sb.from("animal_lover").select("animal_lover_name, photo_link").eq("animal_lover_id", userId).single();
            if (user) {
                document.getElementById("userProfilePhoto").src = user.photo_link || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
            }
            const { count } = await sb.from("notification").select("*",{ count:"exact", head:true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        async function fetchMyAdoptions(userId) {
            const { data: requests, error } = await sb
                .from("adopt_application")
                .select(`*, stray_animal (*, ngo (ngo_id, ngo_name))`)
                .eq("animal_lover_id", userId)
                .order('created_at', { ascending: false });

            const container = document.getElementById("requestsContainer");
            if (error || !requests || requests.length === 0) {
                container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:50px; background:white; border-radius:15px; border:1px solid #e2e8f0; color:#64748b;">No adoption history found.</div>`;
                return;
            }

            container.innerHTML = "";
            requests.forEach(req => {
                const pet = req.stray_animal;
                if (!pet) return;

                const status = (req.adopt_appl_status || "pending").toLowerCase();
                const petPhoto = pet.stray_animal_photolink || 'https://via.placeholder.com/300?text=Pet';

                let topBtn = `<div class="btn btn-status"><i class="fa-solid fa-clock"></i> Pending</div>`;
                if (status === "approved") {
                    topBtn = `<button class="btn btn-approve" onclick="completeAdoption('${req.adopt_appl_id}','${pet.stray_animal_id}')">Complete Adoption</button>`;
                } else if (status === "completed") {
                    topBtn = `<div class="btn btn-status" style="background:#dcfce7; color:#166534;"><i class="fa-solid fa-check-circle"></i> Adopted</div>`;
                }

                const actionButtons = (status === "approved" || status === "completed") ? `
                    <div class="action-row">
                        <button class="btn btn-vet" onclick="goToVet('${pet.stray_animal_id}')">Book Vet</button>
                        <button class="btn btn-ngo" onclick="viewNGO('${pet.ngo?.ngo_id || pet.ngo_id}')">View NGO</button>
                    </div>
                ` : `<div class="btn btn-status">Waiting for NGO...</div>`;

                container.innerHTML += `
                    <div class="card">
                        <img src="${petPhoto}" class="pet-photo" onerror="this.src='https://ui-avatars.com/api/?name=${pet.animal_name}&background=3b82f6&color=fff'">
                        <div class="card-content">
                            <span class="ngo-info">${pet.ngo?.ngo_name || 'Verified NGO'}</span>
                            <div class="pet-info"><h3>${pet.animal_name}</h3></div>
                            <div class="status-box">
                                <b>Status:</b> <span style="text-transform: capitalize;">${status}</span>
                            </div>
                        </div>
                        <div class="btn-group">
                            ${topBtn}
                            ${actionButtons}
                        </div>
                    </div>
                `;
            });
        }

        function goToVet(petId) { window.location.href = `vet.html?pet_id=${petId}`; }
        function viewNGO(ngoId) { window.location.href = `ngo-details.html?ngo_id=${ngoId}`; }
        function completeAdoption(reqId, petId) { window.location.href = `complete-adoption.html?request_id=${reqId}&pet_id=${petId}`; }
        function logout() { localStorage.clear(); window.location.href = "login.html"; }
