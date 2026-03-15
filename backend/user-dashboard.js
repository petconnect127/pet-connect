   /* SUPABASE CONFIG */
        const supabaseUrl = "https://wckrphcrylyzycmrfgra.supabase.co";
        const supabaseKey = "sb_publishable_8XwWwSVu2FFlOrEYElt66w_vjfnpzMC";
        const sb = supabase.createClient(supabaseUrl, supabaseKey);

        /* LOGIN PROTECTION */
        const role = localStorage.getItem("role");
        const userId = localStorage.getItem("user_id");

        if(role !== "user" || !userId){
            window.location.href = "login.html";
        }

        /* DATA LOADING */
        async function init() {
            try {
                // 1. Fetch User Data
                const { data: userData, error: userError } = await sb
                    .from("animal_lover")
                    .select("animal_lover_name, photo_link")
                    .eq("animal_lover_id", userId)
                    .single();

                if (userData) {
                    document.getElementById("heroUsername").innerText = userData.animal_lover_name;
                    
                    const userPhoto = document.getElementById("userProfilePhoto");
                    const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.animal_lover_name)}&background=random`;
                    
                    // Set photo and handle broken links
                    userPhoto.src = userData.photo_link || fallback;
                    userPhoto.onerror = function() {
                        this.src = fallback;
                    };
                }

                // 2. Fetch Notification Count
                const { count, error: notifError } = await sb
                    .from("notification")
                    .select("*", { count: "exact", head: true })
                    .eq("animal_lover_id", userId)
                    .eq("status", "unread");

                if (!notifError) {
                    document.getElementById("notifCount").innerText = count || 0;
                }
            } catch (err) {
                console.error("Initialization failed:", err);
            }
        }

        // Use DOMContentLoaded to ensure elements are available
        document.addEventListener("DOMContentLoaded", init);

        function openNotifications(){ window.location.href="notification.html"; }
        
        function logout(){
            localStorage.clear();
            window.location.href="login.html";
        }
    