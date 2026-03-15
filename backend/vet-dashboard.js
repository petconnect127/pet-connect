 const vetId = localStorage.getItem("vet_id");

        document.addEventListener("DOMContentLoaded", async () => {
            if (!vetId) { window.location.href = "login.html"; return; }

            const { data: vet } = await sb.from("vet").select("*").eq("vet_id", vetId).single();
            if (vet) {
                document.getElementById("vetName").innerText = `DR. ${vet.vet_name.toUpperCase()}`;
                document.getElementById("vetSpec").innerText = vet.vet_specialist || "Veterinary Surgeon";
                const photo = vet.vet_photo_url || "https://ui-avatars.com/api/?name=" + encodeURIComponent(vet.vet_name);
                document.getElementById("sidebarPhoto").src = photo;
                document.getElementById("navProfilePhoto").src = photo;
            }

            fetchDashboardData();
        });

        async function fetchDashboardData() {
            const tbody = document.getElementById("appointmentTable");

            try {
                const { data: appointments, error } = await sb
                    .from("slot_appointment")
                    .select(`
                        slot_appt_id, appointment_date, slot_time, status,
                        owned_pet_id, stray_animal_id,
                        animal_lover ( animal_lover_name ),
                        owned_pet ( pet_name ),
                        stray_animal ( animal_name )
                    `)
                    .eq("vet_id", vetId)
                    .order("appointment_date", { ascending: false });

                if (error) throw error;

                // Stats Calculation
                document.getElementById("todaySlots").innerText = appointments.length;
                const completedPatients = new Set();
                appointments.forEach(app => {
                    if (app.status === 'Completed') {
                        if (app.owned_pet_id) completedPatients.add('owned_' + app.owned_pet_id);
                        if (app.stray_animal_id) completedPatients.add('stray_' + app.stray_animal_id);
                    }
                });
                document.getElementById("totalPatients").innerText = completedPatients.size;

                if (!appointments.length) {
                    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px;">No appointments found.</td></tr>`;
                    return;
                }

                tbody.innerHTML = appointments.slice(0, 10).map(app => {
                    const petName = app.owned_pet?.pet_name || app.stray_animal?.animal_name || "Unknown";
                    const status = (app.status || 'pending').toLowerCase();
                    
                    // Dynamic Action Buttons
                    let buttons = '';
                    if (status === 'pending') {
                        buttons = `
                            <button class="action-btn btn-book" onclick="updateStatus('${app.slot_appt_id}', 'Booked')"><i class="fa-solid fa-thumbs-up"></i></button>
                            <button class="action-btn btn-reject" onclick="updateStatus('${app.slot_appt_id}', 'Rejected')"><i class="fa-solid fa-thumbs-down"></i></button>`;
                    } else if (status === 'booked') {
                        buttons = `
                            <button class="action-btn btn-approve" onclick="updateStatus('${app.slot_appt_id}', 'Completed')"><i class="fa-solid fa-check-double"></i></button>
                            <button class="action-btn btn-reject" onclick="updateStatus('${app.slot_appt_id}', 'Cancelled')"><i class="fa-solid fa-calendar-xmark"></i></button>`;
                    } else {
                        buttons = `<button class="action-btn btn-revert" onclick="updateStatus('${app.slot_appt_id}', 'Booked')"><i class="fa-solid fa-rotate-left"></i></button>`;
                    }

                    return `
                        <tr>
                            <td>
                                <div style="font-weight:600;">${app.appointment_date}</div>
                                <div style="font-size:12px; color:#64748b;">${app.slot_time}</div>
                            </td>
                            <td><b>🐾 ${petName}</b> ${!app.owned_pet_id ? '<span class="type-tag">STRAY</span>' : ''}</td>
                            <td>${app.animal_lover?.animal_lover_name || "Guest"}</td>
                            <td><span class="status-badge status-${status}">${app.status}</span></td>
                            <td><div class="btn-group">${buttons}</div></td>
                        </tr>`;
                }).join("");

            } catch (err) {
                console.error(err);
                tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; color:red;">Error loading data.</td></tr>`;
            }
        }

        async function updateStatus(id, status) {
            const { error } = await sb.from('slot_appointment').update({ status }).eq('slot_appt_id', id);
            if (!error) fetchDashboardData();
            else alert("Update failed: " + error.message);
        }

        function logout() { localStorage.clear(); window.location.href = "login.html"; }