   const params = new URLSearchParams(window.location.search);
        const petId = params.get("pet_id");
        const ngoId = localStorage.getItem("ngo_id");
        let existingPhotoURL = "";

        document.addEventListener("DOMContentLoaded", async () => {
            if(!ngoId) { window.location.href="../login.html"; return; }
            if(!petId) { alert("No Pet ID found"); window.location.href="pet-list.html"; return; }

            // 1. Load NGO Info
            const { data:ngo } = await sb.from("ngo").select("*").eq("ngo_id", ngoId).maybeSingle();
            if(ngo){
                const avatar = ngo.ngo_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name)}&background=3b82f6&color=fff`;
                document.getElementById("ngoName").innerText = ngo.ngo_name;
                document.getElementById("ngoEmail").innerText = ngo.ngo_email;
                document.getElementById("sidebarPhoto").src = avatar;
                document.getElementById("navProfilePhoto").src = avatar;
            }

            // 2. Load Pet Data
            const { data, error } = await sb.from("stray_animal").select("*").eq("stray_animal_id", petId).single();
            if(error){ alert("Error loading pet data"); return; }

            document.getElementById("name").value = data.animal_name || "";
            document.getElementById("breed").value = data.breed || "";
            document.getElementById("species").value = data.species || "Dog";
            document.getElementById("gender").value = data.gender || "Male";
            document.getElementById("age").value = data.age || "";
            document.getElementById("weight").value = data.weight || "";
            document.getElementById("medical").value = data.medical_history || "";
            document.getElementById("vaccination").value = data.vaccination || "";
            document.getElementById("status").value = data.status || "not adopted";
            document.getElementById("location_address").value = data.animal_location_address || "";
            document.getElementById("animal_lat").value = data.animal_lat || "";
            document.getElementById("animal_lng").value = data.animal_lng || "";
            
            existingPhotoURL = data.stray_animal_photolink || "";
            document.getElementById("preview").src = existingPhotoURL;
        });

        function detectLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((position) => {
                    document.getElementById("animal_lat").value = position.coords.latitude;
                    document.getElementById("animal_lng").value = position.coords.longitude;
                    alert("GPS Updated!");
                });
            }
        }

        document.getElementById("photoFile").addEventListener("change", (e) => {
            const file = e.target.files[0];
            if(file) document.getElementById("preview").src = URL.createObjectURL(file);
        });

        document.getElementById("editForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            let photoURL = existingPhotoURL;
            const file = document.getElementById("photoFile").files[0];

            if(file){
                const fileName = `pet-${petId}-${Date.now()}`;
                const { error:uploadError } = await sb.storage.from("stray-animals").upload(fileName, file);
                if(uploadError){ alert("Photo upload failed"); return; }
                const { data:urlData } = sb.storage.from("stray-animals").getPublicUrl(fileName);
                photoURL = urlData.publicUrl;
            }

            const { error } = await sb.from("stray_animal").update({
                animal_name: document.getElementById("name").value,
                breed: document.getElementById("breed").value,
                species: document.getElementById("species").value,
                gender: document.getElementById("gender").value,
                age: document.getElementById("age").value,
                weight: document.getElementById("weight").value,
                medical_history: document.getElementById("medical").value,
                vaccination: document.getElementById("vaccination").value,
                status: document.getElementById("status").value,
                stray_animal_photolink: photoURL,
                animal_location_address: document.getElementById("location_address").value,
                animal_lat: document.getElementById("animal_lat").value || null,
                animal_lng: document.getElementById("animal_lng").value || null,
                updated_at: new Date()
            }).eq("stray_animal_id", petId);

            if(!error){
                alert("Pet Profile Updated!");
                window.location.href="pet-list.html";
            } else {
                alert("Update failed: " + error.message);
            }
        });

        function goTo(page) { window.location.href = page; }
        function logout() { localStorage.clear(); window.location.href = "../login.html"; }