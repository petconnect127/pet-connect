 const params = new URLSearchParams(window.location.search);
        const vetId = params.get('vet_id');
        const petId = params.get('pet_id');     
        const strayId = params.get('stray_id'); 
        const loverId = localStorage.getItem("user_id");

        let selectedTime = null;

        document.addEventListener("DOMContentLoaded", async () => {
            if (!loverId) { window.location.href = "login.html"; return; }
            await initHeader();
            
            const datePicker = document.getElementById('apptDate');
            const today = new Date().toISOString().split('T')[0];
            datePicker.value = today;
            datePicker.setAttribute('min', today);

            if (!vetId || (!petId && !strayId)) {
                alert("Missing information. Returning to Vet list.");
                window.location.href = "vet.html";
            } else {
                if (strayId) document.getElementById('petDisplay').innerText = "Booking for your adopted pet";
                fetchBookedSlots();
            }
        });

        async function initHeader() {
            try {
                const { data: user } = await sb.from("animal_lover")
                    .select("animal_lover_name, photo_link")
                    .eq("animal_lover_id", loverId)
                    .single();

                if (user) {
                    const photoImg = document.getElementById("userProfilePhoto");
                    const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.animal_lover_name)}&background=random`;
                    photoImg.src = user.photo_link || fallback;
                }

                const { count } = await sb.from("notification")
                    .select("*", { count: "exact", head: true })
                    .eq("animal_lover_id", loverId)
                    .eq("status", "unread");
                
                document.getElementById("notifCount").innerText = count || 0;
            } catch (err) {
                console.error("Header Error:", err);
            }
        }

        const timeSlots = [
            "10:00 - 11:00", "11:00 - 12:00", "12:00 - 01:00",
            "01:00 - 02:00", "02:00 - 03:00", "03:00 - 04:00",
            "04:00 - 05:00", "05:00 - 06:00"
        ];

        async function fetchBookedSlots() {
            if(!vetId) return;
            const date = document.getElementById('apptDate').value;
            const wrapper = document.getElementById('slotsWrapper');
            wrapper.innerHTML = `<p style="grid-column: span 2; text-align:center;">Checking availability...</p>`;

            const { data: bookings } = await sb
                .from('slot_appointment')
                .select('slot_time')
                .eq('vet_id', vetId)
                .eq('appointment_date', date)
                .in('status', ['Confirmed', 'Pending']);

            wrapper.innerHTML = "";
            
            timeSlots.forEach(time => {
                const isBooked = bookings?.some(b => b.slot_time === time);
                const isBreak = (time === "02:00 - 03:00");
                
                const btn = document.createElement('div');
                btn.className = 'slot-btn';
                
                if (isBreak) {
                    btn.classList.add('break');
                    btn.innerHTML = `<span>${time}</span><span class="status-label">Lunch Break</span>`;
                } else if (isBooked) {
                    btn.classList.add('booked');
                    btn.innerHTML = `<span>${time}</span><span class="status-label">Unavailable</span>`;
                } else {
                    btn.innerHTML = `<span>${time}</span><span class="status-label">Available</span>`;
                    btn.onclick = () => selectSlot(btn, time);
                }
                wrapper.appendChild(btn);
            });
        }

        function selectSlot(element, time) {
            document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
            element.classList.add('selected');
            selectedTime = time;
            document.getElementById('bookBtn').disabled = false;
        }

        async function submitBooking() {
            const btn = document.getElementById('bookBtn');
            btn.disabled = true;
            btn.innerText = "Booking...";

            const bookingData = {
                vet_id: vetId,
                animal_lover_id: loverId,
                appointment_date: document.getElementById('apptDate').value,
                slot_time: selectedTime,
                status: 'Pending',
                owned_pet_id: petId || null,
                stray_animal_id: strayId || null
            };

            const { error } = await sb.from('slot_appointment').insert([bookingData]);

            if (error) {
                alert("Error: " + error.message);
                btn.disabled = false;
                btn.innerText = "Confirm Booking Request";
            } else {
                alert("Request sent successfully!");
                window.location.href = "my-appointments.html";
            }
        }

        function logout() { localStorage.clear(); window.location.href = "login.html"; }