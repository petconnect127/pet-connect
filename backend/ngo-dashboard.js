document.addEventListener("DOMContentLoaded", async () => {
            const ngoId = localStorage.getItem("ngo_id");
            if(!ngoId) { window.location.href="login.html"; return; }

            const { data:ngo } = await sb.from("ngo").select("*").eq("ngo_id", ngoId).maybeSingle();
            if(ngo){
                document.getElementById("ngoName").innerText = ngo.ngo_name || "Pet NGO";
                document.getElementById("ngoEmail").innerText = ngo.ngo_email;
                const avatar = ngo.ngo_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name || 'NGO')}&background=3b82f6&color=fff`;
                document.getElementById("sidebarPhoto").src = avatar;
                document.getElementById("navProfilePhoto").src = avatar;
            }

            fetchDashboardStats(ngoId);
            fetchRecentActivity(ngoId);
        });

        async function fetchRecentActivity(ngoId) {
            try {
                const { data: latestApp } = await sb
                    .from("adopt_application")
                    .select("stray_animal!inner(animal_name), animal_lover!inner(animal_lover_name)")
                    .eq("stray_animal.ngo_id", ngoId)
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .maybeSingle();

                if (latestApp) {
                    document.getElementById("latestReqName").innerText = latestApp.animal_lover.animal_lover_name;
                    document.getElementById("latestReqDetail").innerText = `Wants to adopt ${latestApp.stray_animal.animal_name}`;
                }

                const { data: latestDon } = await sb
                    .from("donation")
                    .select("donation_amount, animal_lover:user_id(animal_lover_name)")
                    .eq("ngo_id", ngoId)
                    .order('donation_date', { ascending: false })
                    .limit(1)
                    .maybeSingle();

                if (latestDon) {
                    document.getElementById("latestDonAmt").innerText = `₹${latestDon.donation_amount}`;
                    const donorName = latestDon.animal_lover?.animal_lover_name || "Anonymous Donor";
                    document.getElementById("latestDonDetail").innerText = `Received from ${donorName}`;
                }
            } catch (err) { console.error("Activity Error:", err); }
        }

        async function fetchDashboardStats(ngoId) {
            try {
                const { count:petCount } = await sb.from("stray_animal").select("*", { count: "exact", head: true }).eq("ngo_id", ngoId);
                animate("petCount", petCount || 0);

                const { data:reqs } = await sb.from("adopt_application").select("adopt_appl_status, stray_animal!inner(ngo_id)").eq("stray_animal.ngo_id", ngoId).ilike("adopt_appl_status", "Pending");
                animate("pendingCount", reqs?.length || 0);

                const { count:adoptedCount } = await sb.from("stray_animal").select("*", { count: "exact", head: true }).eq("ngo_id", ngoId).eq("status", "adopted");
                animate("adoptedCount", adoptedCount || 0);

                const { data:donations, error:donError } = await sb.from("donation").select("donation_amount, donation_status").eq("ngo_id", ngoId);
                
                if(!donError && donations) {
                    const validDonations = donations.filter(d => ['paid', 'completed', 'received'].includes(d.donation_status.toLowerCase()));
                    const totalAmount = validDonations.reduce((acc, curr) => acc + (parseFloat(curr.donation_amount) || 0), 0);
                    const totalCount = validDonations.length;
                    animateCurrency("donationTotal", totalAmount);
                    document.getElementById("donationCountLabel").innerText = `${totalCount} Donations Received`;
                }
            } catch (err) { console.error("Stats Error:", err); }
        }

        function animate(id, end) {
            const element = document.getElementById(id);
            let start = 0;
            const duration = 1000;
            const stepTime = 20;
            const increment = end / (duration / stepTime);
            const timer = setInterval(() => {
                start += increment;
                if (start >= end) { start = end; clearInterval(timer); }
                element.innerText = Math.floor(start);
            }, stepTime);
        }

        function animateCurrency(id, end) {
            const element = document.getElementById(id);
            let start = 0;
            const duration = 1000;
            const stepTime = 20;
            const increment = end / (duration / stepTime);
            const timer = setInterval(() => {
                start += increment;
                if (start >= end) { start = end; clearInterval(timer); }
                element.innerText = "₹" + Math.floor(start).toLocaleString();
            }, stepTime);
        }

        function goTo(page) { window.location.href = page; }
        function logout() { localStorage.clear(); window.location.href = "login.html"; }