document.addEventListener("DOMContentLoaded", async ()=>{

const userId=localStorage.getItem("user_id");

if(!userId){
window.location.href="login.html";
return;
}

/* GET URL DATA */

const params=new URLSearchParams(window.location.search);

const requestId=params.get("request_id");
const petId=params.get("pet_id");

/* FETCH PET DETAILS */

const { data: pet } = await sb
.from("stray_animal")
.select("*")
.eq("stray_animal_id",petId)
.maybeSingle();

if(!pet){
alert("Pet not found");
window.location.href="my-adoptions.html";
return;
}

/* SHOW DETAILS */

document.getElementById("petName").innerText=pet.animal_name;
document.getElementById("petSpecies").innerText=pet.species || "-";
document.getElementById("petBreed").innerText=pet.breed || "-";
document.getElementById("petGender").innerText=pet.gender || "-";
document.getElementById("petAge").innerText=pet.age || "-";

document.getElementById("petPhoto").src=
pet.stray_animal_photolink || "https://via.placeholder.com/400";

/* CONFIRM ADOPTION */

document.getElementById("confirmBtn").onclick=async()=>{

if(!confirm("Confirm adoption?")) return;

/* INSERT ADOPTION */

const { error } = await sb
.from("adoption")
.insert([{

adopt_appl_id:requestId,
animal_lover_id:userId,
stray_animal_id:petId,
adoption_date:new Date().toISOString(),
status:"completed"

}]);

if(error){
alert(error.message);
return;
}

/* UPDATE PET STATUS */

await sb
.from("stray_animal")
.update({ stray_animal_status:"adopted" })
.eq("stray_animal_id",petId);

/* UPDATE REQUEST */

await sb
.from("adopt_application")
.update({ adopt_appl_status:"completed" })
.eq("adopt_appl_id",requestId);

alert("🎉 Adoption completed!");

window.location.href="my-adoptions.html";

};

});

