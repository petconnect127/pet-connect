 const loverId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id"); 
        const urlParams = new URLSearchParams(window.location.search);
        const vetIdToBook = urlParams.get("vet_id");
        const strayId = urlParams.get("stray_id"); 

        document.addEventListener("DOMContentLoaded", async () => {
            if (!loverId) {
                window.location.href = "login.html";
                return;
            }

            await initHeader(loverId);

            if (strayId && vetIdToBook) {
                document.getElementById('mainContent').style.display = 'none';
                document.getElementById('loadingOverlay').style.display = 'flex';
                window.location.href = `book-slot.html?vet_id=${vetIdToBook}&stray_id=${strayId}`;
            }
        });

        async function initHeader(userId) {
            const { data: user } = await sb.from("animal_lover").select("animal_lover_name, photo_link").eq("animal_lover_id", userId).single();
            if (user) {
                document.getElementById("userProfilePhoto").src = user.photo_link || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
            }
            const { count } = await sb.from("notification").select("*",{ count:"exact", head:true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        function previewFile() {
            const file = document.getElementById('pet_photo').files[0];
            if (file) document.getElementById('uploadText').innerText = "Selected: " + file.name;
        }

        function calculateAge() {
            const dobVal = document.getElementById('dob').value;
            if (!dobVal) return;
            const dob = new Date(dobVal);
            const today = new Date();
            let years = today.getFullYear() - dob.getFullYear();
            if (today.getMonth() < dob.getMonth() || (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())) years--;
            document.getElementById('age').value = years < 0 ? 0 : years;
        }

        document.getElementById("petForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const btn = document.getElementById("submitBtn");
            btn.disabled = true;
            btn.innerText = "Saving Profile...";

            try {
                let photoUrl = "";
                const fileInput = document.getElementById('pet_photo');
                if (fileInput.files.length > 0) {
                    const file = fileInput.files[0];
                    const fileName = `${Date.now()}-${file.name}`;
                    await sb.storage.from('avatars').upload(`pets/${fileName}`, file);
                    photoUrl = sb.storage.from('avatars').getPublicUrl(`pets/${fileName}`).data.publicUrl;
                }

                const { data, error } = await sb.from("owned_pet").insert([{
                    animal_lover_id: loverId,
                    pet_name: document.getElementById("pet_name").value,
                    species: document.getElementById("species").value,
                    breed: document.getElementById("breed").value,
                    gender: document.getElementById("gender").value,
                    dob: document.getElementById("dob").value,
                    age: parseInt(document.getElementById("age").value) || 0,
                    weight: parseFloat(document.getElementById("weight").value) || 0,
                    medical_history: document.getElementById("medical_history").value,
                    special_needs: document.getElementById("special_needs").value,
                    photo_url: photoUrl
                }]).select();

                if (error) throw error;
                window.location.href = `book-slot.html?vet_id=${vetIdToBook}&pet_id=${data[0].owned_pet_id}`;
            } catch (err) {
                alert("Error: " + err.message);
                btn.disabled = false;
                btn.innerText = "Save & Choose Slot";
            }
        });

        function logout() { localStorage.clear(); window.location.href = "login.html"; }
 