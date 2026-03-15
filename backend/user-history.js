document.addEventListener("DOMContentLoaded", async () => {
            const userId = localStorage.getItem("user_id") || localStorage.getItem("animal_lover_id");
            if (!userId) { window.location.href = "login.html"; return; }

            await initHeader(userId);
            await fetchDonationHistory(userId);
        });

        async function initHeader(userId) {
            const { data: user } = await sb.from("animal_lover").select("animal_lover_name, photo_link").eq("animal_lover_id", userId).single();
            if (user) {
                document.getElementById("userProfilePhoto").src = user.photo_link || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
            }
            const { count } = await sb.from("notification").select("*",{ count:"exact", head:true }).eq("animal_lover_id", userId).eq("status", "unread");
            document.getElementById("notifCount").innerText = count || 0;
        }

        async function fetchDonationHistory(userId) {
            try {
                const { data, error } = await sb
                    .from('donation')
                    .select(`
                        donation_amount,
                        donation_status,
                        donation_date,
                        ngo ( ngo_name )
                    `)
                    .eq('user_id', parseInt(userId)) 
                    .order('donation_date', { ascending: false });

                if (error) throw error;

                const tbody = document.getElementById("historyBody");
                
                if (!data || data.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No donations found yet. Thank you for your support!</td></tr>`;
                    return;
                }

                tbody.innerHTML = data.map(d => {
                    const date = new Date(d.donation_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                    const status = (d.donation_status || 'pending').toLowerCase();
                    const isPaid = status === 'paid' || status === 'completed' || status === 'success';

                    return `
                        <tr>
                            <td style="font-weight:600;"><i class="fa-solid fa-building-ngo" style="margin-right:8px; color:#3b82f6;"></i> ${d.ngo ? d.ngo.ngo_name : 'Verified NGO Partner'}</td>
                            <td style="font-weight:700; color:#1e293b;">₹${d.donation_amount}</td>
                            <td style="color:#64748b;">${date}</td>
                            <td>
                                <span class="badge ${isPaid ? 'badge-paid' : 'badge-pending'}">
                                    <i class="fa-solid ${isPaid ? 'fa-circle-check' : 'fa-clock'}" style="margin-right:4px;"></i>
                                    ${isPaid ? 'Success' : 'Pending'}
                                </span>
                            </td>
                        </tr>
                    `;
                }).join('');
            } catch (err) {
                console.error("History Error:", err);
                document.getElementById("historyBody").innerHTML = `<tr><td colspan="4" style="text-align:center; padding:40px; color:red;">Failed to load history.</td></tr>`;
            }
        }

        function logout() { localStorage.clear(); window.location.href = "login.html"; }