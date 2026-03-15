
document.addEventListener("DOMContentLoaded", loadNotifications);

async function loadNotifications(){

const userId = localStorage.getItem("user_id");

const { data } = await sb
.from("notification")
.select("*")
.eq("animal_lover_id", userId)
.order("notification_date",{ascending:false});

const container = document.getElementById("notifList");

if(!data || data.length===0){
container.innerHTML="<p>No notifications</p>";
return;
}

data.forEach(n=>{

const cls = n.status === "unread" ? "notification unread" : "notification read";

container.innerHTML += `

<div class="${cls}" onclick="openPet('${n.missing_animal_id}','${n.notification_id}')">

<p>${n.message}</p>

<div class="time">
${new Date(n.notification_date).toLocaleString()}
</div>

</div>

`;

});

}

async function openPet(petId, notifId){

/* MARK NOTIFICATION READ */

await sb
.from("notification")
.update({ status:"read" })
.eq("notification_id",notifId);

window.location.href="missing-details.html?id="+petId;

}
