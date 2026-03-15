
const params = new URLSearchParams(window.location.search);
const petId = params.get("id");

const currentUser = localStorage.getItem("user_id");

loadPet();


async function loadPet(){

const { data:pet } = await sb
.from("missing_animal")
.select("*")
.eq("missing_animal_id",petId)
.single();


if(!pet){

document.getElementById("petDetails").innerHTML="Pet not found";
return;

}

let buttonHTML="";


/* CASE 1 : PET ALREADY FOUND */

if(pet.status === "found"){

buttonHTML = `
<button class="btn disabled">
Pet Already Found
</button>
`;

}


/* CASE 2 : OWNER CAN MARK FOUND */

else if(currentUser === pet.animal_lover_id){

buttonHTML = `
<button class="btn found" onclick="markFound()">
Mark as Found
</button>
`;

}


/* CASE 3 : OTHER USERS CAN RESPOND */

else{

buttonHTML = `
<button class="btn respond" onclick="respondPet()">
I Saw This Pet
</button>
`;

}


let statusLabel = pet.status === "found"
? '<span class="status-found">Found</span>'
: '<span class="status-missing">Missing</span>';


document.getElementById("petDetails").innerHTML = `

<div class="pet">

<img src="${pet.photo_link || 'https://via.placeholder.com/300'}">

<div>

<h2>${pet.animal_name}</h2>

<p><b>Breed:</b> ${pet.breed || "-"}</p>

<p><b>Species:</b> ${pet.species || "-"}</p>

<p><b>Gender:</b> ${pet.gender || "-"}</p>

<p><b>Wearing:</b> ${pet.wearing || "-"}</p>

<p><b>Lost Location:</b> ${pet.lost_location}</p>

<p><b>Last Seen:</b>
${new Date(pet.last_seen_time).toLocaleString()}
</p>

<p><b>Status:</b> ${statusLabel}</p>

${buttonHTML}

</div>

</div>

`;

}


/* GO TO FOUND PAGE */

function respondPet(){

window.location.href = "found.html?pet_id=" + petId;

}


/* OWNER MARK PET FOUND */

async function markFound(){

if(!confirm("Mark pet as found?")) return;

const { error } = await sb
.from("missing_animal")
.update({ status:"found" })
.eq("missing_animal_id",petId);

if(error){

alert(error.message);

}else{

alert("Pet marked as found");

window.location.href="lost-found.html";

}

}
