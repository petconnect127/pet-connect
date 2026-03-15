 const userId = localStorage.getItem("user_id");
        let selectedFile = null;

        document.addEventListener("DOMContentLoaded", () => {
            loadUserData();
        });

        async function loadUserData() {
            if (!userId) return window.location.href = "login.html";

            const { data } = await sb.from('animal_lover').select('*').eq('animal_lover_id', userId).single();

            if (data) {
                document.getElementById("userName").value = data.animal_lover_name || '';
                document.getElementById("userEmail").value = data.animal_lover_email || '';
                document.getElementById("userContact").value = data.contact || '';
                
                const preview = document.getElementById("previewPhoto");
                const navPhoto = document.getElementById("navProfilePhoto");
                const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(data.animal_lover_name)}&background=random`;
                
                const finalPhoto = data.photo_link || fallback;
                preview.src = finalPhoto;
                navPhoto.src = finalPhoto;
                
                preview.onerror = function() { this.src = fallback; };
                navPhoto.onerror = function() { this.src = fallback; };
            }

            const { count } = await sb.from("notification").select("*", { count: "exact", head: true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        function previewImage(input) {
            if (input.files && input.files[0]) {
                selectedFile = input.files[0];
                const reader = new FileReader();
                reader.onload = e => document.getElementById("previewPhoto").src = e.target.result;
                reader.readAsDataURL(selectedFile);
            }
        }

        document.getElementById("editProfileForm").onsubmit = async (e) => {
            e.preventDefault();
            const btn = document.getElementById("saveBtn");
            const msg = document.getElementById("msg");
            btn.disabled = true;
            btn.innerText = "Saving...";

            try {
                let finalPhotoUrl = document.getElementById("previewPhoto").src;

                if (selectedFile) {
                    const fileName = `profile_${userId}_${Date.now()}.jpg`;
                    const { error: uploadError } = await sb.storage
                        .from('profile_images') 
                        .upload(fileName, selectedFile, { upsert: true, contentType: selectedFile.type });

                    if (uploadError) throw uploadError;

                    const { data: publicUrlData } = sb.storage.from('profile_images').getPublicUrl(fileName);
                    finalPhotoUrl = publicUrlData.publicUrl;
                }

                const { error: dbError } = await sb.from('animal_lover')
                    .update({
                        animal_lover_name: document.getElementById("userName").value,
                        contact: document.getElementById("userContact").value,
                        photo_link: finalPhotoUrl,
                        updated_at: new Date().toISOString()
                    })
                    .eq('animal_lover_id', userId);

                if (dbError) throw dbError;

                msg.style.color = "green";
                msg.innerText = "Profile updated successfully!";
                setTimeout(() => window.location.href = "user-dashboard.html", 1200);

            } catch (err) {
                msg.style.color = "red";
                msg.innerText = "Error: " + err.message;
                btn.disabled = false;
                btn.innerText = "Save Changes";
            }
        };

        function logout() {
            localStorage.clear();
            window.location.href = "login.html";
        }