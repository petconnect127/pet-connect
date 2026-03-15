 const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");

        if(!userId) {
            window.location.href = "login.html";
        }

        async function initPage() {
            // Notification Count
            const { count } = await sb.from("notification").select("*", { count: "exact", head: true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;

            loadBookings();
        }

        async function loadBookings() {
            const listDiv = document.getElementById("bookingList");
            
            const { data: appointments, error } = await sb
                .from('slot_appointment')
                .select(`
                    *,
                    owned_pet (pet_name, photo_url),
                    stray_animal (animal_name, stray_animal_photolink),
                    vet (vet_name, vet_clinic_name)
                `)
                .eq('animal_lover_id', userId)
                .order('created_at', { ascending: false });

            if (error) {
                listDiv.innerHTML = `<p style="text-align:center; color:red;">Failed to load data. Please refresh.</p>`;
                return;
            }

            if (!appointments || appointments.length === 0) {
                listDiv.innerHTML = `<div class="empty-state"><h3>No Bookings Yet</h3><p>You haven't scheduled any vet visits yet.</p></div>`;
                return;
            }

            listDiv.innerHTML = appointments.map(app => {
                const displayStatus = app.status || 'Pending';
                let statusClass = 'status-pending';
                
                if(displayStatus === 'Confirmed' || displayStatus === 'Approved') statusClass = 'status-confirmed';
                if(displayStatus === 'Cancelled' || displayStatus === 'Rejected') statusClass = 'status-cancelled';

                let petName = "Unknown Pet";
                let petImg = null;
                let isAdopted = false;

                if (app.stray_animal) {
                    petName = app.stray_animal.animal_name;
                    petImg = app.stray_animal.stray_animal_photolink;
                    isAdopted = true;
                } else if (app.owned_pet) {
                    petName = app.owned_pet.pet_name;
                    petImg = app.owned_pet.photo_url;
                }

                const finalImg = petImg || `https://ui-avatars.com/api/?name=${petName}&background=random`;

                return `
                <div class="appt-card">
                    <img src="${finalImg}" class="pet-thumb" onerror="this.src='https://ui-avatars.com/api/?name=${petName}&background=random'">
                    <div class="info">
                        <h4>${petName} ${isAdopted ? '<span class="type-tag">ADOPTED</span>' : ''}</h4>
                        <p><i class="fa-solid fa-user-doctor"></i> <b>Dr. ${app.vet?.vet_name || 'Vet Specialist'}</b></p>
                        <p><i class="fa-solid fa-hospital"></i> ${app.vet?.vet_clinic_name || 'Clinic'}</p>
                        <p style="margin-top:8px; color: #3b82f6; font-weight:600;">
                            <i class="fa-regular fa-calendar-days"></i> ${app.appointment_date} | 
                            <i class="fa-regular fa-clock"></i> ${app.slot_time}
                        </p>
                    </div>
                    <div class="status-badge ${statusClass}">${displayStatus}</div>
                </div>
            `}).join('');
        }

        function logout() {
            localStorage.clear();
            window.location.href = "login.html";
        }

        initPage();