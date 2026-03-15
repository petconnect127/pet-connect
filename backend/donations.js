  const ngoId = localStorage.getItem("ngo_id");

    document.addEventListener("DOMContentLoaded", async () => {
        if (!ngoId) { window.location.href = "login.html"; return; }

        const { data:ngo } = await sb.from("ngo").select("*").eq("ngo_id", ngoId).maybeSingle();
        if(ngo){
            document.getElementById("ngoName").innerText = ngo.ngo_name || "Pet NGO";
            document.getElementById("ngoEmail").innerText = ngo.ngo_email;
            const avatar = ngo.ngo_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(ngo.ngo_name || 'NGO')}&background=3b82f6&color=fff`;
            document.getElementById("sidebarPhoto").src = avatar;
            document.getElementById("navProfilePhoto").src = avatar;
        }

        loadDonations();
    });

    async function loadDonations() {
        try {
            const { data, error } = await sb
                .from('donation')
                .select(`
                    donation_id,
                    donation_amount,
                    donation_status,
                    donation_date,
                    user_id,
                    animal_lover:user_id (
                        animal_lover_name
                    )
                `)
                .eq('ngo_id', ngoId)
                .order('donation_date', { ascending: false });

            if (error) throw error;

            const tbody = document.getElementById('donationsBody');
            
            if (!data || data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:40px; color:#94a3b8;">No donations found.</td></tr>`;
                return;
            }

            const total = data.filter(d => d.donation_status.toLowerCase() !== 'pending')
                              .reduce((acc, curr) => acc + parseFloat(curr.donation_amount), 0);
            document.getElementById('stats').innerText = `Verified Total: ₹${total.toLocaleString()}`;

            tbody.innerHTML = data.map(d => {
                const isPending = d.donation_status.toLowerCase() === 'pending';
                const donorName = d.animal_lover ? d.animal_lover.animal_lover_name : "Unknown User";
                
                // FIXED: Convert ID to string before substring to prevent crash
                const rawId = d.user_id ? d.user_id.toString() : "000000";
                const displayId = rawId.length > 8 ? rawId.substring(0,8) + "..." : rawId;

                return `
                    <tr>
                        <td><span class="user-id-pill">#${displayId}</span></td>
                        <td><span class="user-name">${donorName}</span></td>
                        <td style="font-weight:800; color:var(--secondary);">₹${parseFloat(d.donation_amount).toLocaleString()}</td>
                        <td>${new Date(d.donation_date).toLocaleDateString('en-GB')}</td>
                        <td>
                            <span class="status-badge ${isPending ? 'status-pending' : 'status-paid'}">
                                ${isPending ? 'Pending' : 'Received'}
                            </span>
                        </td>
                        <td>
                            ${isPending ? 
                                `<button class="action-btn btn-approve" onclick="updateStatus('${d.donation_id}', 'paid')"><i class="fa-solid fa-check"></i> Approve</button>` : 
                                `<button class="action-btn btn-revert" onclick="updateStatus('${d.donation_id}', 'pending')"><i class="fa-solid fa-rotate-left"></i> Undo</button>`
                            }
                        </td>
                    </tr>
                `;
            }).join('');

        } catch (err) {
            console.error("Fetch error:", err);
            document.getElementById('donationsBody').innerHTML = `<tr><td colspan="6" style="color:red; text-align:center;">Error: ${err.message}</td></tr>`;
        }
    }

    async function updateStatus(id, status) {
        try {
            const { error } = await sb
                .from('donation')
                .update({ donation_status: status })
                .eq('donation_id', id);

            if (error) throw error;
            loadDonations(); 
        } catch (err) {
            alert("Update failed: " + err.message);
        }
    }

    function goTo(page) { window.location.href = page; }
    function logout() { localStorage.clear(); window.location.href = "login.html"; }