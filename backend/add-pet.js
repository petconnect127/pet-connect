const ngoId = localStorage.getItem("ngo_id");

        document.addEventListener("DOMContentLoaded", async () => {
            if(!ngoId) { window.location.href="../login.html"; return; }

            // Load NGO Sidebar Info
            const { data:ngo } = await sb.from("ngo").select("*").eq("ngo_id", ngoId).maybeSingle();
            if(ngo){
                document.getElementById("ngoName").innerText = ngo.ngo_name || "Pet NGO";
                document.getElementById("ngoEmail").innerText = ngo.ngo_email;
                const avatar = ngo.ngo_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name || 'NGO')}&background=3b82f6&color=fff`;
                document.getElementById("sidebarPhoto").src = avatar;
                document.getElementById("navProfilePhoto").src = avatar;
            }
        });

        /* GPS DETECTION */
        function detectLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((position) => {
                    document.getElementById("animal_lat").value = position.coords.latitude;
                    document.getElementById("animal_lng").value = position.coords.longitude;
                    alert("GPS Coordinates captured successfully!");
                }, (err) => {
                    alert("Permission denied or location unavailable.");
                });
            }
        }

        /* AGE CALCULATION */
        document.getElementById("dob").addEventListener("change", function(){
            const dob = new Date(this.value);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const m = today.getMonth() - dob.getMonth();
            if(m < 0 || (m === 0 && today.getDate() < dob.getDate())){ age--; }
            document.getElementById("age").value = age < 0 ? 0 : age;
        });

        /* IMAGE PREVIEW */
        document.getElementById("photo").addEventListener("change", function(){
            const file = this.files[0];
            if(file){
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = document.getElementById("imagePreview");
                    img.src = e.target.result;
                    img.style.display="block";
                }
                reader.readAsDataURL(file);
            }
        });

        /* FORM SUBMIT */
        document.getElementById("petForm").addEventListener("submit", async(e) => {
            e.preventDefault();
            const file = document.getElementById("photo").files[0];
            const fileName = Date.now() + "_" + file.name;

            // 1. Upload to Storage
            const { error:uploadError } = await sb.storage.from("stray-animals").upload(fileName, file);
            if(uploadError){ alert("Photo upload failed"); return; }

            // 2. Get URL
            const { data:urlData } = sb.storage.from("stray-animals").getPublicUrl(fileName);

            // 3. Insert Database
            const { error } = await sb.from("stray_animal").insert([{
                ngo_id: ngoId,
                animal_name: document.getElementById("name").value,
                breed: document.getElementById("breed").value || null,
                species: document.getElementById("species").value,
                gender: document.getElementById("gender").value,
                dob: document.getElementById("dob").value || null,
                age: document.getElementById("age").value || null,
                weight: document.getElementById("weight").value || null,
                medical_history: document.getElementById("medical").value || null,
                vaccination: document.getElementById("vaccination").value || null,
                status: document.getElementById("status").value,
                stray_animal_photolink: urlData.publicUrl,
                animal_location_address: document.getElementById("location_address").value,
                animal_lat: document.getElementById("animal_lat").value || null,
                animal_lng: document.getElementById("animal_lng").value || null,
                created_at: new Date()
            }]);

            if(!error) {
                alert("Pet added to your inventory!");
                window.location.href = "../ngo-dashboard.html";
            } else {
                alert("Error: " + error.message);
            }
        });

        function goTo(page) { window.location.href = page; }
        function logout() { localStorage.clear(); window.location.href = "../login.html"; }