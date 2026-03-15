document.addEventListener("DOMContentLoaded", async () => {
    const userId = localStorage.getItem("user_id");
    if (!userId) {
        window.location.href = "login.html";
        return;
    }

    // Initialize Header (User data and Notifications)
    async function initHeader() {
        try {
            const { data: user } = await sb.from("animal_lover")
                .select("animal_lover_name, photo_link")
                .eq("animal_lover_id", userId)
                .single();

            if (user) {
                const photoImg = document.getElementById("userProfilePhoto");
                const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
                photoImg.src = user.photo_link || fallback;
            }

            const { count } = await sb.from("notification")
                .select("*", { count: "exact", head: true })
                .eq("animal_lover_id", userId)
                .eq("status", "unread");

            document.getElementById("notifCount").innerText = count || 0;
        } catch (err) {
            console.error("Header Error:", err);
        }
    }

    initHeader();

    // Image Preview Logic
    const photoInput = document.getElementById("photo");
    const imagePreview = document.getElementById("imagePreview");

    if (photoInput) {
        photoInput.addEventListener("change", function () {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    imagePreview.src = e.target.result;
                    imagePreview.style.display = "block";
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Form Submission Logic
    const missingForm = document.getElementById("missingForm");
    if (missingForm) {
        missingForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById("submitBtn");
            submitBtn.innerText = "Processing...";
            submitBtn.disabled = true;

            let photoUrl = "";
            const file = document.getElementById("photo").files[0];

            try {
                // 1. Upload Photo to Supabase Storage
                if (file) {
                    const fileName = `${Date.now()}_${file.name}`;
                    const { data: uploadData, error: uploadError } = await sb.storage
                        .from("missing-animals")
                        .upload(fileName, file);

                    if (uploadError) throw uploadError;

                    const { data: publicUrlData } = sb.storage
                        .from("missing-animals")
                        .getPublicUrl(fileName);
                    
                    photoUrl = publicUrlData.publicUrl;
                }

                // 2. Insert Data into Database
                const { error: dbError } = await sb.from("missing_animal").insert([{
                    animal_lover_id: userId,
                    animal_name: document.getElementById("name").value,
                    breed: document.getElementById("breed").value,
                    species: document.getElementById("species").value,
                    gender: document.getElementById("gender").value,
                    wearing: document.getElementById("wearing").value,
                    lost_location: document.getElementById("location").value,
                    last_seen_time: document.getElementById("lastSeen").value,
                    report_date: new Date().toISOString(),
                    photo_link: photoUrl,
                    status: document.getElementById("status").value
                }]);

                if (dbError) throw dbError;

                alert("Report submitted successfully!");
                window.location.href = "lost-found.html";

            } catch (error) {
                console.error("Error:", error);
                alert("Failed to report: " + error.message);
                submitBtn.disabled = false;
                submitBtn.innerText = "Submit Missing Report";
            }
        });
    }
});

// Logout Global Function
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}