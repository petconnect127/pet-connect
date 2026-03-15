const userId = localStorage.getItem("user_id");
const urlParams = new URLSearchParams(window.location.search);
const currentNgoId = urlParams.get('ngo_id');

async function init() {
    // Redirect if not logged in
    if (!userId) {
        window.location.href = "login.html";
        return;
    }

    // 1. Header Data (User Profile & Notifications)
    try {
        const { data: user } = await sb.from("animal_lover")
            .select("animal_lover_name, photo_link")
            .eq("animal_lover_id", userId)
            .single();

        if (user) {
            const photo = document.getElementById("userProfilePhoto");
            const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
            photo.src = user.photo_link || fallback;
            photo.onerror = () => { photo.src = fallback; };
        }

        const { count } = await sb.from("notification")
            .select("*", { count: "exact", head: true })
            .eq("animal_lover_id", userId)
            .eq("status", "unread");
        
        const notifBadge = document.getElementById("notifCount");
        if(notifBadge) notifBadge.innerText = count || 0;
    } catch (e) {
        console.error("Header load error", e);
    }

    // 2. NGO Data Fetching
    if (!currentNgoId) {
        alert("NGO ID is missing in the URL!");
        return;
    }

    const { data: ngo, error } = await sb.from('ngo').select('*').eq('ngo_id', currentNgoId).single();
    
    if (error) {
        console.error("NGO load error", error);
        document.getElementById('loading').innerHTML = `<p style="color:red;">Error: NGO profile not found.</p>`;
        return;
    }

    if (ngo) {
        // Fill Text Information
        document.getElementById('ngoName').innerText = ngo.ngo_name;
        document.getElementById('ngoReg').innerText = ngo.ngo_registration_no || 'N/A';
        document.getElementById('ngoAddress').innerText = ngo.ngo_address;
        document.getElementById('ngoEmail').innerText = ngo.ngo_email;
        document.getElementById('ngoPhone').innerText = ngo.ngo_office_phone || 'N/A';
        document.getElementById('ngoLandline').innerText = ngo.ngo_landline || 'N/A';
        
        // Handle Website Link
        if (ngo.ngo_website) {
            const link = document.getElementById('ngoWebsite');
            link.href = ngo.ngo_website.startsWith('http') ? ngo.ngo_website : `https://${ngo.ngo_website}`;
            link.innerText = ngo.ngo_website;
        }

        // Handle NGO Photo with Fallback Initials
        const logoImg = document.getElementById('ngoLogo');
        const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name)}&background=3b82f6&color=fff&bold=true`;
        
        // Priority: ngo_photo_url -> initials avatar
        logoImg.src = ngo.ngo_photo_url || fallbackAvatar;
        
        // If the URL exists but the image fails to load, use fallback
        logoImg.onerror = () => { logoImg.src = fallbackAvatar; };
        
        // Switch view from Loading to Content
        document.getElementById('loading').style.display = 'none';
        document.getElementById('ngoContent').style.display = 'block';
    }

    // Handle Donation Button Click
    const donateBtn = document.getElementById('mainDonateBtn');
    if (donateBtn) {
        donateBtn.onclick = () => {
            window.location.href = `make-donation.html?ngo_id=${currentNgoId}`;
        };
    }
}

// Global Logout Function
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}

// Start the initialization process
init();