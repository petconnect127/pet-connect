 document.addEventListener("DOMContentLoaded", async () => {
            const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");
            const params = new URLSearchParams(window.location.search);
            const petId = params.get("id");

            if(!userId || !petId) { window.location.href="./adopt.html"; return; }

            // Set up Close Button redirection
            document.getElementById("closeBtn").onclick = () => {
                window.location.href = `./pet-details.html?id=${petId}`;
            };

            await initHeader(userId);
            loadRequestData(petId, userId);
        });

        async function initHeader(userId) {
            const { data: user } = await sb.from("animal_lover").select("animal_lover_name, photo_link").eq("animal_lover_id", userId).single();
            if (user) {
                document.getElementById("userProfilePhoto").src = user.photo_link || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
            }
            const { count } = await sb.from("notification").select("*", { count: "exact", head: true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        async function loadRequestData(petId, userId) {
            const submitBtn = document.getElementById("submitBtn");
            const alertMsg = document.getElementById("alreadySubmittedMsg");

            const { data: pet } = await sb.from("stray_animal").select("animal_name, stray_animal_photolink").eq("stray_animal_id", petId).single();
            if(pet) {
                document.getElementById("petName").innerText = pet.animal_name;
                document.getElementById("petImg").src = pet.stray_animal_photolink || "https://via.placeholder.com/600x220?text=No+Photo";
            }

            const { data: existing } = await sb.from("adopt_application").select("adopt_appl_id").eq("stray_animal_id", petId).eq("animal_lover_id", userId).maybeSingle();

            if(existing) {
                alertMsg.style.display = "block";
                submitBtn.disabled = true;
                submitBtn.innerHTML = "<i class='fa-solid fa-clock-rotate-left'></i> Request Pending";
                document.getElementById("message").disabled = true;
                document.getElementById("message").placeholder = "You have already applied for this pet.";
            }
        }

        document.getElementById("submitBtn").addEventListener("click", async () => {
            const submitBtn = document.getElementById("submitBtn");
            const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");
            const petId = new URLSearchParams(window.location.search).get("id");
            const msg = document.getElementById("message").value;

            submitBtn.disabled = true;
            submitBtn.innerText = "Submitting...";

            const { error } = await sb.from("adopt_application").insert([{
                animal_lover_id: userId,
                stray_animal_id: petId,
                adopt_appl_date: new Date().toISOString(),
                adopt_appl_status: "pending",
                remarks: msg
            }]);

            if(!error) {
                alert("Request Sent successfully!");
                window.location.href = "./adopt.html";
            } else {
                alert(error.message);
                submitBtn.disabled = false;
                submitBtn.innerHTML = "<i class='fa-solid fa-paper-plane'></i> Submit Request";
            }
        });

        function logout() { localStorage.clear(); window.location.href = "./login.html"; }