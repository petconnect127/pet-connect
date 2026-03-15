 const vetId = localStorage.getItem("vet_id");

        document.addEventListener("DOMContentLoaded", async () => {
            if (!vetId) { window.location.href = "login.html"; return; }

            // Fetch Vet Profile
            const { data: vet } = await sb.from("vet").select("*").eq("vet_id", vetId).single();
            if (vet) {
                document.getElementById("vetName").innerText = `DR. ${vet.vet_name.toUpperCase()}`;
                document.getElementById("vetSpec").innerText = vet.vet_specialist || "Veterinary Surgeon";
                const photo = vet.vet_photo_url || "https://ui-avatars.com/api/?name=" + encodeURIComponent(vet.vet_name);
                document.getElementById("sidebarPhoto").src = photo;
                document.getElementById("navProfilePhoto").src = photo;
            }

            fetchCompletedPatients();
        });

        async function fetchCompletedPatients() {
            const grid = document.getElementById("patientGrid");
            
            // Logic: Fetch appointments that are 'Completed'
            const { data: apps, error } = await sb
                .from('slot_appointment')
                .select(`
                    owned_pet (*),
                    stray_animal (*)
                `)
                .eq('vet_id', vetId)
                .eq('status', 'Completed');

            if (error) { console.error(error); return; }

            // Extract Unique Patients
            const patientMap = new Map();

            apps.forEach(app => {
                if (app.owned_pet) {
                    patientMap.set('owned_' + app.owned_pet.owned_pet_id, { ...app.owned_pet, isStray: false });
                } else if (app.stray_animal) {
                    patientMap.set('stray_' + app.stray_animal.stray_id, { 
                        pet_name: app.stray_animal.animal_name, 
                        breed: app.stray_animal.breed,
                        species: app.stray_animal.species,
                        photo_url: app.stray_animal.stray_animal_photolink,
                        medical_history: app.stray_animal.medical_history,
                        isStray: true 
                    });
                }
            });

            const uniquePatients = Array.from(patientMap.values());

            if (uniquePatients.length === 0) {
                grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:50px; color:#94a3b8;">No completed patient records found.</p>`;
                return;
            }

            grid.innerHTML = uniquePatients.map(pet => `
                <div class="patient-card">
                    <img src="${pet.photo_url || 'https://ui-avatars.com/api/?name=' + pet.pet_name}" class="pet-photo">
                    <p class="pet-name">${pet.pet_name} ${pet.isStray ? '<span class="type-tag">STRAY</span>' : ''}</p>
                    <p class="pet-breed">${pet.species} | ${pet.breed || 'Unknown'}</p>
                    <div class="info-row">
                        <div class="info-pill">${pet.gender || 'N/A'}</div>
                        <div class="info-pill">${pet.weight || '--'} KG</div>
                    </div>
                    <button class="view-btn" onclick='showBio(${JSON.stringify(pet)})'>View Full Bio</button>
                </div>
            `).join('');
        }

        function showBio(pet) {
            document.getElementById("modalPetName").innerText = pet.pet_name + "'s Medical Bio";
            document.getElementById("modalDetails").innerHTML = `
                <p><strong>Species:</strong> ${pet.species} | <strong>Breed:</strong> ${pet.breed || 'N/A'}</p>
                <div style="background:#f8fafc; padding:15px; border-radius:10px; font-size:13px; border:1px solid #e2e8f0; margin-top:10px;">
                    <strong>History:</strong><br>${pet.medical_history || 'No history recorded.'}
                </div>
                ${pet.special_needs ? `<p style="margin-top:10px;"><strong>Special Needs:</strong> ${pet.special_needs}</p>` : ''}
            `;
            document.getElementById("bioModal").style.display = 'flex';
        }

        function closeModal() { document.getElementById("bioModal").style.display = 'none'; }

        function filterPatients() {
            const val = document.getElementById("search").value.toLowerCase();
            const cards = document.querySelectorAll(".patient-card");
            cards.forEach(c => c.style.display = c.innerText.toLowerCase().includes(val) ? '' : 'none');
        }

        function logout() {
            localStorage.clear();
            window.location.href = "login.html";
        }