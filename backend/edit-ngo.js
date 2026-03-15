  const ngoId = localStorage.getItem("ngo_id");
        let existingPhotoUrl = "";

        document.addEventListener("DOMContentLoaded", async () => {
            if (!ngoId) { 
                window.location.href = 'login.html'; 
                return; 
            }

            try {
                const { data: ngo, error } = await sb.from("ngo").select("*").eq("ngo_id", ngoId).single();

                if (error || !ngo) throw error;

                existingPhotoUrl = ngo.ngo_photo_url;
                const photo = existingPhotoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name)}&background=3b82f6&color=fff`;
                
                document.getElementById("currentPhoto").src = photo;
                document.getElementById("sidebarPhoto").src = photo;
                document.getElementById("navProfilePhoto").src = photo;
                document.getElementById("ngoNameDisplay").innerText = ngo.ngo_name;

                document.getElementById("ngo_id_display").value = ngo.ngo_id;
                document.getElementById("ngo_name").value = ngo.ngo_name || "";
                document.getElementById("ngo_email").value = ngo.ngo_email || "";
                document.getElementById("ngo_office_phone").value = ngo.ngo_office_phone || "";
                document.getElementById("ngo_landline").value = ngo.ngo_landline || "";
                document.getElementById("ngo_website").value = ngo.ngo_website || "";
                document.getElementById("ngo_address").value = ngo.ngo_address || "";

                document.getElementById("loadingArea").style.display = "none";
                document.getElementById("formArea").style.display = "block";

            } catch (err) {
                console.error("Fetch error:", err);
                document.getElementById("loadingArea").innerHTML = `<p style="color:red">Error loading profile data.</p>`;
            }
        });

        async function uploadImage(file) {
            const fileName = `ngo_logos/${ngoId}_${Date.now()}`;
            const { data, error } = await sb.storage.from('avatars').upload(fileName, file);
            if (error) throw error;
            const { data: urlData } = sb.storage.from('avatars').getPublicUrl(fileName);
            return urlData.publicUrl;
        }

        document.getElementById("editForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const saveBtn = document.getElementById("saveBtn");
            saveBtn.disabled = true;
            saveBtn.innerText = "Saving...";

            try {
                let photoUrl = existingPhotoUrl;
                const fileInput = document.getElementById("photo_file");
                
                if (fileInput.files.length > 0) {
                    photoUrl = await uploadImage(fileInput.files[0]);
                }

                const updates = {
                    ngo_name: document.getElementById("ngo_name").value,
                    ngo_office_phone: document.getElementById("ngo_office_phone").value,
                    ngo_landline: document.getElementById("ngo_landline").value,
                    ngo_website: document.getElementById("ngo_website").value,
                    ngo_address: document.getElementById("ngo_address").value,
                    ngo_photo_url: photoUrl
                };

                const { error } = await sb.from("ngo").update(updates).eq("ngo_id", ngoId);
                if (error) throw error;

                alert("Profile Updated Successfully!");
                window.location.href = "ngo-dashboard.html";
            } catch (err) {
                alert("Error: " + err.message);
                saveBtn.disabled = false;
                saveBtn.innerText = "Save Changes";
            }
        });

        function logout() {
            localStorage.clear();
            window.location.href = "login.html";
        }