 const vetId = localStorage.getItem("vet_id");
        let existingPhotoUrl = "";

        // UI: Days Generator
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const daysContainer = document.getElementById('daysContainer');
        days.forEach(day => {
            daysContainer.innerHTML += `
                <input type="checkbox" name="working_days" value="${day}" id="day-${day}" class="day-checkbox">
                <label for="day-${day}" class="day-label">${day}</label>
            `;
        });

        document.addEventListener("DOMContentLoaded", async () => {
            if (!vetId) { window.location.href = 'login.html'; return; }

            const { data: vet } = await sb.from("vet").select("*").eq("vet_id", vetId).single();

            if (vet) {
                // Set Profile Images (Side/Nav/Form)
                const photo = vet.vet_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(vet.vet_name)}`;
                existingPhotoUrl = vet.vet_photo_url;
                document.getElementById("currentPhoto").src = photo;
                document.getElementById("sidebarPhoto").src = photo;
                document.getElementById("navProfilePhoto").src = photo;
                
                // Set Side Text
                document.getElementById("sideVetName").innerText = `DR. ${vet.vet_name.toUpperCase()}`;
                document.getElementById("sideVetSpec").innerText = vet.vet_specialist || "Specialist";

                // Fill Form
                document.getElementById("vet_id").value = vet.vet_id;
                document.getElementById("vet_name").value = vet.vet_name;
                document.getElementById("vet_email").value = vet.vet_email;
                document.getElementById("vet_mobile").value = vet.vet_mobile;
                document.getElementById("vet_clinic_name").value = vet.vet_clinic_name;
                document.getElementById("vet_license").value = vet.vet_license;
                document.getElementById("vet_specialist").value = vet.vet_specialist;
                document.getElementById("vet_clinic_address").value = vet.vet_clinic_address;

                if (vet.vet_clinic_days) {
                    const daysArray = vet.vet_clinic_days.split(',').map(d => d.trim());
                    daysArray.forEach(day => {
                        const cb = document.getElementById(`day-${day}`);
                        if (cb) cb.checked = true;
                    });
                }

                if (vet.vet_clinic_timing && vet.vet_clinic_timing.includes(' - ')) {
                    const times = vet.vet_clinic_timing.split(' - ');
                    document.getElementById("time_from").value = times[0];
                    document.getElementById("time_to").value = times[1];
                }
            }
        });

        async function uploadImage(file) {
            const fileName = `vet_${vetId}_${Date.now()}`;
            const { data, error } = await sb.storage.from('avatars').upload(`vets/${fileName}`, file);
            if (error) throw error;
            return sb.storage.from('avatars').getPublicUrl(`vets/${fileName}`).data.publicUrl;
        }

        document.getElementById("editForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const saveBtn = document.getElementById("saveBtn");
            saveBtn.disabled = true;
            saveBtn.innerText = "Processing Update...";

            try {
                let photoUrl = existingPhotoUrl;
                const fileInput = document.getElementById("photo_file");
                if (fileInput.files.length > 0) {
                    photoUrl = await uploadImage(fileInput.files[0]);
                }

                const selectedDays = Array.from(document.querySelectorAll('input[name="working_days"]:checked'))
                                          .map(cb => cb.value).join(', ');

                const updates = {
                    vet_name: document.getElementById("vet_name").value,
                    vet_email: document.getElementById("vet_email").value,
                    vet_mobile: document.getElementById("vet_mobile").value,
                    vet_clinic_name: document.getElementById("vet_clinic_name").value,
                    vet_license: document.getElementById("vet_license").value,
                    vet_specialist: document.getElementById("vet_specialist").value,
                    vet_clinic_address: document.getElementById("vet_clinic_address").value,
                    vet_clinic_days: selectedDays,
                    vet_clinic_timing: `${document.getElementById("time_from").value} - ${document.getElementById("time_to").value}`,
                    vet_photo_url: photoUrl,
                    updated_at: new Date()
                };

                const { error } = await sb.from("vet").update(updates).eq("vet_id", vetId);
                if (error) throw error;

                alert("Profile and Clinic settings updated successfully!");
                location.reload();
            } catch (err) {
                alert("Error: " + err.message);
                saveBtn.disabled = false;
                saveBtn.innerText = "Update Profile";
            }
        });

        function logout() {
            localStorage.clear();
            window.location.href = "login.html";
        }