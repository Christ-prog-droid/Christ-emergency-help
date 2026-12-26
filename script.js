let contacts = JSON.parse(localStorage.getItem('contacts') || '[]');

function save(){ localStorage.setItem('contacts', JSON.stringify(contacts)); show(); }

function show(){
  document.getElementById('list').innerHTML = contacts.map((c,i)=>`
    <li><span><b>${c.name}</b><br>${c.phone}</span>
    <button onclick="removeContact(${i})">Delete</button></li>`).join('');
}

function addContact(){
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  if(!name || !phone) return alert('Enter name and phone number');
  contacts.push({name, phone});
  document.getElementById('name').value='';
  document.getElementById('phone').value='';
  save();
}

function removeContact(i){ contacts.splice(i,1); save(); }

function sendAlert(){
  const msg = document.getElementById('danger').value.trim();
  if(!msg) return alert('Type your danger first');
  if(contacts.length===0) return alert('Add at least one emergency contact first');

  document.getElementById('status').innerText = 'Getting your location...';

  const numbers = contacts.map(c=>c.phone).join(',');

  function openSMS(location){
    const text = `DANGER ALERT!\n${msg}\n${location}`;
    window.location.href = `sms:${numbers}?&body=${encodeURIComponent(text)}`;
  }

  if(!navigator.geolocation){
    return openSMS('Location not available');
  }

  navigator.geolocation.getCurrentPosition(
    pos=>{
      const link = `Find me here: https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
      openSMS(link);
    },
    ()=> openSMS('GPS is OFF, location not available'),
    {enableHighAccuracy:true, timeout:10000}
  );
}

show();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
