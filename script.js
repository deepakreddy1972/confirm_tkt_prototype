"use strict";
const $=id=>document.getElementById(id);
let db=JSON.parse(localStorage.getItem("confirmticket"))||{events:[{event_id:1,event_name:"Music Night",category:"Music",venue:"Auditorium",available_seats:100,ticket_price:499},{event_id:2,event_name:"Tech Summit",category:"Technology",venue:"Main Hall",available_seats:80,ticket_price:799}],customers:[],bookings:[],payments:[]};
let user=null,table="events";
const save=()=>localStorage.setItem("confirmticket",JSON.stringify(db));
const next=(t,k)=>Math.max(0,...db[t].map(x=>x[k]))+1;
function renderEvents(){
 $("events-grid").innerHTML=db.events.map(e=>`<article class="event-card"><h3>${e.event_name}</h3><p>${e.category} | ${e.venue}</p><p>₹${e.ticket_price} | ${e.available_seats} seats</p><button onclick="book(${e.event_id})">Book Now</button></article>`).join("");
}
function register(name,email,phone){
 if(db.customers.some(c=>c.email===email))return alert("Email exists");
 db.customers.push({customer_id:next("customers","customer_id"),full_name:name,email,phone});save();alert("Registered!");
}
function login(email){
 user=db.customers.find(c=>c.email===email);alert(user?"Login successful":"Account not found");
}
function book(id){
 if(!user)return alert("Login first");
 let e=db.events.find(x=>x.event_id===id),q=+prompt("Number of tickets?");
 if(!e||q<1||q>e.available_seats)return alert("Invalid tickets");
 let total=q*e.ticket_price,b=next("bookings","booking_id");
 e.available_seats-=q;
 db.bookings.push({booking_id:b,customer_id:user.customer_id,event_id:id,tickets:q,status:"Confirmed",total_amount:total});
 db.payments.push({payment_id:next("payments","payment_id"),booking_id:b,amount:total,payment_status:"Demo paid"});
 save();renderEvents();renderBookings();renderDatabase();alert("Booking confirmed!");
}
function renderBookings(){
 $("bookings-list").innerHTML=user?db.bookings.filter(b=>b.customer_id===user.customer_id).map(b=>`<p>Booking #${b.booking_id} | ${b.status} | ₹${b.total_amount}</p>`).join(""):"Please login";
}
function cancelBooking(id){
 let b=db.bookings.find(x=>x.booking_id===id);if(!b||b.status==="Cancelled")return;
 b.status="Cancelled";db.events.find(e=>e.event_id===b.event_id).available_seats+=b.tickets;save();renderEvents();renderBookings();
}
function renderDatabase(){
 $("database-body").innerHTML=db[table].map(r=>`<tr>${Object.values(r).map(v=>`<td>${v}</td>`).join("")}</tr>`).join("");
}
function exportDB(){
 let a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)]));a.href=u;a.download="confirmticket-database.json";a.click();URL.revokeObjectURL(u);
}
function init(){
 renderEvents();renderBookings();renderDatabase();$("export-database").onclick=exportDB;
 document.querySelectorAll(".db-tab").forEach(b=>b.onclick=()=>{table=b.dataset.table;renderDatabase();});
}
save();document.addEventListener("DOMContentLoaded",init);
