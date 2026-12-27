const firebaseConfig = {
  apiKey: "AIzaSyB9S3frWjuE3uu4PMnSxeyzrGSLUv8Djzo",
  authDomain: "christ-emergency-help-bcab7.firebaseapp.com",
  projectId: "christ-emergency-help-bcab7",
  storageBucket: "christ-emergency-help-bcab7.firebasestorage.app",
  messagingSenderId: "741327301522",
  appId: "1:741327301522:web:b7c255dbe8a64efd246f4b",
  measurementId: "G-JRD9KDLTX7"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
let watchId = null;
let alertId = null;

function register(){
  auth.createUserWithEmailAndPassword(email.value, password.value)
    .then(()=>alert('Registered and logged in'))
    .catch(e=>alert(e.message));
}
function login(){
  auth.signInWithEmailAndPassword(email.value, password.value)
    .then(()=>alert('Logged in'))
    .catch(e=>alert(e.message));
}
function logout(){ auth.signOut(); }

auth.onAuthStateChanged(user=>{
  userStatus.textContent = user ? 'Logged in: ' + user.email : 'Not logged in';
  if(user) loadLiveAlerts();
  else liveAlerts.innerHTML = 'Login to see alerts';
});

function saveMyInfo(){
  localStorage.setItem('myName', myName.value.trim());
  localStorage.setItem('myPhone', myPhone.value.trim());
  alert('Saved');
}
myName.value = localStorage.getItem('myName') || '';
myPhone.value = localStorage.getItem('myPhone') || '';

function addContact(){
  if(!contactName.value || !contactPhone.value) return alert('Fill contact name and phone');
  contacts.push({name: contactName.value.trim(), phone: contactPhone.value.trim()});
  localStorage.setItem('contacts', JSON.stringify(contacts));
  contactName.value = ''; contactPhone.value = '';
  show();
}
function deleteContact(i){
  contacts.splice(i,1);
  localStorage.setItem('contacts', JSON.stringify(contacts));
  show();
}
function show(){
  list.innerHTML = contacts.map((c,i)=>
    `<p>${c.name} - ${c.phone} <button onclick="deleteContact(${i})">Delete</button></p>`
  ).join('') || 'No contact yet';
}
show();

async function sendAlert(){
  if(!auth.currentUser) return alert('Login first');
  if(!myName.value || !myPhone.value) return alert('Save My Info first');
  if(contacts.length === 0) return alert('Add emergency contact first');

  liveStatus.textContent = 'Getting GPS location...';

  navigator.geolocation.getCurrentPosition(async pos=>{
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const msg = message.value.trim();
    const map = `https://maps.google.com/?q=${lat},${lng}`;

    const doc = await db.collection('alerts').add({
      name: myName.value.trim(),
      phone: myPhone.value.trim(),
      email: auth.currentUser.email,
      message: msg,
      lat: lat,
      lng: lng,
      active: true,
      time: firebase.firestore.FieldValue.serverTimestamp()
    });
    alertId = doc.id;
    liveStatus.textContent = '🔴 LIVE location sharing ON';
        const text = `🚨 ${myName.value.trim()} dey danger! ${msg} My location: ${map} Call me: +234${myPhone.value.trim()}`;

    try {
      const smsRes = await fetch("/api/send-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numbers: contacts.map(c => c.phone),
          message: text
        })
      });
      const smsData = await smsRes.json();
      console.log("android texter:", smsData);
      alert(smsRes.ok ? "SMS sent automatic ✅" : "SMS failed: " + JSON.stringify(smsData));
    } catch(e) {
      alert("SMS error: " + e.message);
    }

    // Automatic update every time victim moves
    watchId = navigator.geolocation.watchPosition(p=>{
      if(!alertId) return;
      db.collection('alerts').doc(alertId).update({
        lat: p.coords.latitude,
        lng: p.coords.longitude,
        time: firebase.firestore.FieldValue.serverTimestamp()
      });
    }, e=>console.log(e), {enableHighAccuracy:true});

  }, ()=>alert('Allow location permission'), {enableHighAccuracy:true});
}

function stopLive(){
  if(watchId) navigator.geolocation.clearWatch(watchId);
  if(alertId) db.collection('alerts').doc(alertId).update({active:false});
  watchId = null; alertId = null;
  liveStatus.textContent = 'Live location stopped';
}

function loadLiveAlerts(){
  db.collection('alerts').where('active','==',true)
    .onSnapshot(snap=>{
      if(snap.empty){ liveAlerts.innerHTML = 'No live alert now'; return; }
      liveAlerts.innerHTML = snap.docs.map(d=>{
        const a = d.data();
        return `<div>
          <p><b>${a.name}</b> - ${a.phone}</p>
          <p>${a.message}</p>
          <a href="https://maps.google.com/?q=${a.lat},${a.lng}" target="_blank">📍 Open Live Map</a>
          <hr>
        </div>`;
      }).join('');
    }, e=> liveAlerts.innerHTML = e.message);
}

if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js');
}
