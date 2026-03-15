   document.addEventListener("DOMContentLoaded", async () => {
            const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");
            if (!userId) { window.location.href = "login.html"; return; }

            await initHeader(userId);
            await fetchReports(userId);
        });

        async function initHeader(userId) {
            const { data: user } = await sb.from("animal_lover").select("animal_lover_name, photo_link").eq("animal_lover_id", userId).single();
            if (user) {
                document.getElementById("userProfilePhoto").src = user.photo_link || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
            }
            const { count } = await sb.from("notification").select("*", { count: "exact", head: true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        async function fetchReports(userId) {
            const container = document.getElementById("petContainer");
            const { data: pets, error } = await sb.from("missing_animal").select("*").eq("animal_lover_id", userId).order("created_at", { ascending: false });

            if (error || !pets || pets.length === 0) {
                container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:100px 0; background:white; border-radius:15px; border:1px solid #e2e8f0;">
                    <i class="fa-solid fa-paw" style="font-size:50px; color:#e2e8f0; margin-bottom:20px;"></i>
                    <p style="color:#64748b; font-size:18px;">You haven't posted any reports yet.</p>
                </div>`;
                return;
            }

            container.innerHTML = "";
            for (const pet of pets) {
                const { data: responses } = await sb.from("responder").select("*").eq("missing_animal_id", pet.missing_animal_id).order("response_date", { ascending: false });

                let responseHTML = "";
                if (responses && responses.length > 0) {
                    responses.forEach(r => {
                        responseHTML += `<div class="response-item">${r.response_message}<small>${new Date(r.response_date).toLocaleDateString()}</small></div>`;
                    });
                } else {
                    responseHTML = "<p style='color:#94a3b8; font-size:12px; margin:0;'>No community feedback yet.</p>";
                }

                const statusClass = pet.status === "found" ? "status-found" : "status-missing";
                const isFound = pet.status === "found";

                container.innerHTML += `
                    <div class="pet-card">
                        <img src="${pet.photo_link || 'https://via.placeholder.com/400x300?text=No+Photo'}" onerror="this.src='https://ui-avatars.com/api/?name=${pet.animal_name}&background=3b82f6&color=fff'">
                        <div class="pet-info">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                                <h3 style="margin:0; font-size:1.1rem; color:#1e293b;">${pet.animal_name}</h3>
                                <span class="status-badge ${statusClass}">${pet.status}</span>
                            </div>
                            <p style="margin:5px 0; font-size:13px; color:#64748b;"><i class="fa-solid fa-dog" style="width:18px;"></i> ${pet.breed || 'Unknown'}</p>
                            <p style="margin:5px 0; font-size:13px; color:#64748b;"><i class="fa-solid fa-location-dot" style="width:18px;"></i> ${pet.lost_location}</p>

                            <div class="responses-container">
                                <span class="responses-title"><i class="fa-solid fa-comments"></i> Community Feedback</span>
                                <div class="responses-list">${responseHTML}</div>
                            </div>

                            ${!isFound ? `<button class="btn-found" onclick="markFound('${pet.missing_animal_id}')"><i class="fa-solid fa-check"></i> Mark as Found</button>` : ''}
                        </div>
                    </div>`;
            }
        }

        async function markFound(id) {
            if (!confirm("Is this pet safely back home?")) return;
            const { error } = await sb.from("missing_animal").update({ status: "found" }).eq("missing_animal_id", id);
            if (!error) location.reload();
        }

        function logout() { localStorage.clear(); window.location.href = "login.html"; }