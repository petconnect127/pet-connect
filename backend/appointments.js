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

            fetchAppointments();
        });

        async function fetchAppointments() {
            const { data: apps, error } = await sb
                .from('slot_appointment')
                .select(`
                    *,
                    owned_pet (*),
                    stray_animal (*),
                    animal_lover (animal_lover_name, contact)
                `)
                .eq('vet_id', vetId)
                .order('appointment_date', { ascending: true });

            if (error) { console.error("Fetch Error:", error); return; }
            render(apps);
        }

        function render(apps) {
            const tbody = document.getElementById("appointmentBody");
            if (!apps || !apps.length) {
                tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:40px; color:#94a3b8;">No appointments found.</td></tr>`;
                return;
            }

            tbody.innerHTML = apps.map(app => {
                const owner = app.animal_lover || { animal_lover_name: 'Unknown', contact: 'N/A' };
                const currentStatus = (app.status || 'pending').toLowerCase();
                const statusClass = `status-${currentStatus}`;
                
                let petData = null;
                let isStray = false;

                if (app.stray_animal) {
                    petData = {
                        name: app.stray_animal.animal_name,
                        breed: app.stray_animal.breed || 'Unknown',
                        species: app.stray_animal.species || 'Stray',
                        img: app.stray_animal.stray_animal_photolink,
                        age: app.stray_animal.age || 'N/A',
                        weight: app.stray_animal.weight || 'N/A',
                        history: app.stray_animal.medical_history || 'Adopted from NGO.'
                    };
                    isStray = true;
                } else if (app.owned_pet) {
                    petData = {
                        name: app.owned_pet.pet_name,
                        breed: app.owned_pet.breed,
                        species: app.owned_pet.species,
                        img: app.owned_pet.photo_url,
                        age: app.owned_pet.age,
                        weight: app.owned_pet.weight,
                        history: app.owned_pet.medical_history
                    };
                }

                if (!petData) {
                    petData = { name: 'Unknown Pet', breed: '-', species: '-', img: '', age: '?', weight: '?', history: 'No data' };
                }

                const cleanHistory = petData.history ? petData.history.replace(/'/g, "\\'").replace(/\n/g, " ") : "No history available.";

                // ACTION LOGIC BASED ON STATUS
                let actionButtons = '';
                if (currentStatus === 'pending') {
                    // Pending -> Vet can Approve (Book) or Reject
                    actionButtons = `
                        <button class="action-btn btn-book" title="Approve Booking" onclick="updateStatus('${app.slot_appt_id}', 'Booked')"><i class="fa-solid fa-thumbs-up"></i></button>
                        <button class="action-btn btn-reject" title="Reject" onclick="updateStatus('${app.slot_appt_id}', 'Rejected')"><i class="fa-solid fa-thumbs-down"></i></button>
                    `;
                } else if (currentStatus === 'booked') {
                    // Booked -> Vet can Complete or Cancel
                    actionButtons = `
                        <button class="action-btn btn-approve" title="Mark Completed" onclick="updateStatus('${app.slot_appt_id}', 'Completed')"><i class="fa-solid fa-check-double"></i></button>
                        <button class="action-btn btn-reject" title="Cancel Appointment" onclick="updateStatus('${app.slot_appt_id}', 'Cancelled')"><i class="fa-solid fa-calendar-xmark"></i></button>
                    `;
                } else {
                    // Completed / Cancelled / Rejected -> Allow Revert to Booked
                    actionButtons = `
                        <button class="action-btn btn-revert" title="Revert to Booked" onclick="updateStatus('${app.slot_appt_id}', 'Booked')"><i class="fa-solid fa-rotate-left"></i></button>
                    `;
                }

                return `
                    <tr>
                        <td>
                            <div style="font-weight:700;">${app.appointment_date}</div>
                            <div style="font-size:12px; color:var(--primary);">${app.slot_time}</div>
                        </td>
                        <td>
                            <div class="pet-flex">
                                <img src="${petData.img || 'https://ui-avatars.com/api/?name='+petData.name}" class="pet-img">
                                <div>
                                    <div style="font-weight:700;">${petData.name} ${isStray ? '<span class="type-tag">STRAY</span>' : ''}</div>
                                    <span class="bio-link" onclick="showBio('${petData.name}', '${petData.species}', '${petData.breed}', '${petData.age}', '${petData.weight}', '${cleanHistory}')">Medical Bio</span>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div style="font-weight:600;">${owner.animal_lover_name}</div>
                            <div style="font-size:12px; color:#64748b;">${owner.contact}</div>
                        </td>
                        <td><span class="status-badge ${statusClass}">${app.status}</span></td>
                        <td>
                            <div class="btn-group">
                                ${actionButtons}
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        async function updateStatus(id, status) {
            const { error } = await sb.from('slot_appointment').update({ status }).eq('slot_appt_id', id);
            if (!error) fetchAppointments();
            else alert("Error updating status: " + error.message);
        }

        function showBio(name, species, breed, age, weight, history) {
            document.getElementById("modalPetName").innerText = name + "'s Bio";
            document.getElementById("modalDetails").innerHTML = `
                <p><strong>Species:</strong> ${species} | <strong>Breed:</strong> ${breed}</p>
                <p><strong>Age:</strong> ${age} yrs | <strong>Weight:</strong> ${weight} kg</p>
                <div style="background:#f8fafc; padding:15px; border-radius:10px; font-size:13px; border:1px solid #e2e8f0;">
                    <strong>History:</strong><br>${history}
                </div>
            `;
            document.getElementById("bioModal").style.display = 'flex';
        }

        function closeModal() { document.getElementById("bioModal").style.display = 'none'; }

        function filter() {
            const val = document.getElementById("search").value.toLowerCase();
            const rows = document.querySelectorAll("#appointmentBody tr");
            rows.forEach(r => r.style.display = r.innerText.toLowerCase().includes(val) ? '' : 'none');
        }

        function logout() {
            localStorage.clear();
            window.location.href = "login.html";
        }