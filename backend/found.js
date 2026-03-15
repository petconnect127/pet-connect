
const params = new URLSearchParams(window.location.search);
const petId = params.get("pet_id");

const animalLoverId = localStorage.getItem("user_id");


async function submitResponse(){

const message = document.getElementById("message").value;

if(!message){
alert("Please enter message");
return;
}

/* INSERT INTO RESPONDER */

const { error } = await sb
.from("responder")
.insert([{

animal_lover_id: animalLoverId,
missing_animal_id: petId,
response_message: message,
status:"active"

}]);


if(error){
alert(error.message);
return;
}


/* GET PET OWNER */

const { data:pet } = await sb
.from("missing_animal")
.select("animal_lover_id, animal_name")
.eq("missing_animal_id", petId)
.single();


/* CREATE NOTIFICATION */

await sb
.from("notification")
.insert([{

animal_lover_id: pet.animal_lover_id,
missing_animal_id: petId,
message:"Someone reported seeing your missing pet: "+pet.animal_name,
status:"unread"

}]);


alert("Message sent to pet owner");

window.location.href="missing-details.html?id="+petId;

}

