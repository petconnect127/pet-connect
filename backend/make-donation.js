 const urlParams = new URLSearchParams(window.location.search);
    const ngoIdFromURL = urlParams.get('ngo_id');

    document.getElementById("donationForm").onsubmit = async (e) => {
        e.preventDefault();
        
        const amount = document.getElementById("amount").value;
        const btn = document.getElementById("subBtn");
        const userId = localStorage.getItem("user_id");

        if (!ngoIdFromURL || ngoIdFromURL === "null") {
            alert("Error: NGO ID is missing. Please go back to NGO details.");
            return;
        }

        if (!userId) {
            alert("Please login first.");
            window.location.href = "login.html";
            return;
        }

        btn.disabled = true;
        btn.innerText = "Saving...";

        try {
            // DATA PREPARATION: Keeping ngo_id as the UUID string
            const { error } = await sb.from("donation").insert([{
                ngo_id: ngoIdFromURL, 
                user_id: parseInt(userId),
                donation_amount: parseFloat(amount),
                donation_method: "Cash",
                donation_status: "pending",
                donation_date: new Date().toISOString()
            }]);

            if (error) throw error;

            alert("Donation intent recorded successfully!");
            window.location.href = "user-history.html";

        } catch (error) {
            console.error("Insert Error:", error);
            // If it still says "type integer", it means the Supabase column wasn't changed to UUID/Text
            alert("Submission failed: " + error.message);
            btn.disabled = false;
            btn.innerText = "Submit Intent";
        }
    };