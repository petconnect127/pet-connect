
        const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");
        const role = localStorage.getItem("role");
        
        const urlParams = new URLSearchParams(window.location.search);
        const adoptionPetId = urlParams.get('pet_id');

        async function init() {
            if(role !== "user" || !userId) { window.location.href="login.html"; return; }
            
            // 1. Load Header Data (Profile & Notifs)
            await initHeader(userId);
            
            // 2. Load Vet Grid
            await loadVets();
        }

        async function initHeader(userId) {
            const { data: user } = await sb
                .from("animal_lover")
                .select("animal_lover_name, photo_link")
                .eq("animal_lover_id", userId)
                .single();

            if (user) {
                const userPhoto = document.getElementById("userProfilePhoto");
                const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
                userPhoto.src = user.photo_link || fallback;
                userPhoto.onerror = function() { this.src = fallback; };
            }

            const { count } = await sb.from("notification")
                .select("*",{ count:"exact", head:true })
                .eq("animal_lover_id", userId)
                .eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        async function loadVets() {
            const grid = document.getElementById("vetGrid");
            const { data: vets, error } = await sb.from('vet').select('*');

            if (error || !vets || vets.length === 0) {
                grid.innerHTML = "<p>No veterinarians available right now.</p>";
                return;
            }

            grid.innerHTML = vets.map(vet => {
                const photo = vet.vet_photo_url || `https://ui-avatars.com/api/?name=${vet.vet_name}&background=random`;
                const days = vet.vet_clinic_days ? vet.vet_clinic_days.split(',').map(d => `<span class="day-tag">${d.trim()}</span>`).join('') : '';

                let targetUrl = `./add-pet-details.html?vet_id=${vet.vet_id}`;
                if (adoptionPetId) {
                    targetUrl += `&stray_id=${adoptionPetId}`;
                }

                return `
                <div class="vet-card">
                    <div style="display:flex; gap:15px; align-items:center; margin-bottom: 15px;">
                        <img src="${photo}" class="vet-photo" onerror="this.src='https://ui-avatars.com/api/?name=${vet.vet_name}&background=random'">
                        <div>
                            <h3 style="margin:0; font-size:1.1rem; color: #1e293b;">Dr. ${vet.vet_name}</h3>
                            <span style="font-size:11px; color:#3b82f6; font-weight:700; text-transform: uppercase;">${vet.vet_specialist}</span>
                        </div>
                    </div>
                    <div class="info-row" style="font-size:0.85rem; color:#64748b; margin-bottom:5px;">
                        <i class="fa-solid fa-hospital" style="color:#94a3b8; width: 18px;"></i> <b>${vet.vet_clinic_name}</b>
                    </div>
                    <div class="info-row" style="font-size:0.85rem; color:#64748b; margin-bottom:10px;">
                        <i class="fa-solid fa-clock" style="color:#94a3b8; width: 18px;"></i> ${vet.vet_clinic_timing}
                    </div>
                    <div style="margin-bottom:15px; min-height: 44px;">${days}</div>
                    <button class="book-now" onclick="window.location.href='${targetUrl}'">Book Now</button>
                </div>
                `;
            }).join('');
        }

        function openNotifications() { window.location.href="notification.html"; }
        function logout() { localStorage.clear(); window.location.href="login.html"; }
        
        init();
    