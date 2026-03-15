document.addEventListener("DOMContentLoaded", async () => {
            const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");
            if (!userId) { window.location.href = "login.html"; return; }

            await initHeader(userId);
            
            const params = new URLSearchParams(window.location.search);
            const petId = params.get("id");

            if(!petId){
                window.location.href="adopt.html";
                return;
            }

            loadPetData(petId);
        });

        async function initHeader(userId) {
            const { data: user } = await sb.from("animal_lover").select("animal_lover_name, photo_link").eq("animal_lover_id", userId).single();
            if (user) {
                document.getElementById("userProfilePhoto").src = user.photo_link || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
            }
            const { count } = await sb.from("notification").select("*", { count: "exact", head: true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        async function loadPetData(petId) {
            const { data: pet, error } = await sb.from("stray_animal").select("*").eq("stray_animal_id", petId).single();

            if(error || !pet){
                alert("Pet details not found");
                window.location.href="adopt.html";
                return;
            }

            document.getElementById("name").innerText = pet.animal_name;
            document.getElementById("photo").src = pet.stray_animal_photolink || "https://via.placeholder.com/800x450?text=No+Photo+Available";
            document.getElementById("breed").innerText = pet.breed || "N/A";
            document.getElementById("species").innerText = pet.species || "N/A";
            document.getElementById("gender").innerText = pet.gender || "N/A";
            document.getElementById("age").innerText = pet.age || "N/A";
            document.getElementById("dob").innerText = pet.dob || "N/A";
            document.getElementById("weight").innerText = pet.weight || "N/A";
            document.getElementById("medical").innerText = pet.medical_history || "N/A";
            document.getElementById("vaccination").innerText = pet.vaccination || "N/A";

            const statusBadge = document.getElementById("statusBadge");
            const adoptBtn = document.getElementById("adoptBtn");
            const status = (pet.status || "available").toLowerCase();

            if(status === "adopted"){
                statusBadge.innerText = "ADOPTED";
                statusBadge.style.background = "#dcfce7";
                statusBadge.style.color = "#166534";
                adoptBtn.innerText = "Already Adopted";
                adoptBtn.disabled = true;
            } else {
                statusBadge.innerText = "AVAILABLE";
                statusBadge.style.background = "#dbeafe";
                statusBadge.style.color = "#1e40af";
            }

            adoptBtn.addEventListener("click", () => {
                window.location.href = `../frontend/request-adoption.html?id=${petId}`;
            });
        }

        function logout() { localStorage.clear(); window.location.href = "login.html"; }