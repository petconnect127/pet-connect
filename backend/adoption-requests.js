document.addEventListener("DOMContentLoaded", async () => {
            const ngoId = localStorage.getItem("ngo_id");
            if(!ngoId) { window.location.href="login.html"; return; }

            // Profile info for Sidebar
            const { data:ngo } = await sb.from("ngo").select("*").eq("ngo_id", ngoId).maybeSingle();
            if(ngo){
                document.getElementById("ngoName").innerText = ngo.ngo_name || "Pet NGO";
                document.getElementById("ngoEmail").innerText = ngo.ngo_email;
                const avatar = ngo.ngo_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name || 'NGO')}&background=3b82f6&color=fff`;
                document.getElementById("sidebarPhoto").src = avatar;
                document.getElementById("navProfilePhoto").src = avatar;
            }

            fetchRequests(ngoId);
        });

        async function fetchRequests(ngoId) {
            const container = document.getElementById("requestsContainer");
            
            const { data, error } = await sb
                .from("adopt_application")
                .select(`
                    adopt_appl_id,
                    remarks,
                    adopt_appl_status,
                    animal_lover_id,
                    stray_animal!inner(
                        stray_animal_id,
                        animal_name,
                        ngo_id
                    )
                `)
                .eq("stray_animal.ngo_id", ngoId)
                .ilike("adopt_appl_status", "pending");

            if(error) { console.error(error); return; }

            if(!data.length) {
                container.innerHTML = `<div style="background:white; padding:40px; border-radius:15px; text-align:center; color:#64748b;">
                    <i class="fa-solid fa-inbox" style="font-size:40px; margin-bottom:15px; opacity:0.3;"></i>
                    <p>No pending requests found.</p>
                </div>`;
                return;
            }

            container.innerHTML = "";
            data.forEach(req => {
                const card = document.createElement("div");
                card.className = "request-card";
                card.innerHTML = `
                    <div class="request-header">
                        <div class="request-info">
                            <h3>Request for ${req.stray_animal.animal_name}</h3>
                            <p><b>Applicant ID:</b> ${req.animal_lover_id}</p>
                        </div>
                        <span class="status-pill">Pending Review</span>
                    </div>
                    <div class="remarks-box">
                        "${req.remarks || 'No message provided by the applicant.'}"
                    </div>
                    <div class="action-group">
                        <button class="btn btn-approve" onclick="updateStatus('${req.adopt_appl_id}', 'approved', '${req.stray_animal.stray_animal_id}')">
                            <i class="fa-solid fa-check"></i> Approve Adoption
                        </button>
                        <button class="btn btn-reject" onclick="updateStatus('${req.adopt_appl_id}', 'rejected', '${req.stray_animal.stray_animal_id}')">
                            <i class="fa-solid fa-xmark"></i> Reject
                        </button>
                    </div>
                `;
                container.appendChild(card);
            });
        }

        async function updateStatus(requestId, status, petId) {
            if(!confirm(`Are you sure you want to ${status} this request?`)) return;

            const { error } = await sb
                .from("adopt_application")
                .update({ adopt_appl_status: status, updated_at: new Date() })
                .eq("adopt_appl_id", requestId);

            if(error) { alert(error.message); return; }

            if(status === "approved") {
                await sb.from("stray_animal").update({ status: "adopted" }).eq("stray_animal_id", petId);
            }

            alert(`Request successfully ${status}`);
            location.reload();
        }

        function goTo(page) { window.location.href = page; }
        function logout() { localStorage.clear(); window.location.href = "login.html"; }