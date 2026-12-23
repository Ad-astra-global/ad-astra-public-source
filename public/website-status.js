'use strict';
const button=document.getElementById('check-status');
const status=document.getElementById('availability');
// The protected QA alias requires a same-origin hosting access cookie. Never send
// customer bearer credentials, use cross-origin credentials, or alter public mode.
const protectedQA=location.protocol==='https:'&&location.hostname==='ad-astra-public-om69-env-isolated-qa-ad-astra-global.vercel.app'&&location.port==='';
const requestCredentials=protectedQA?'same-origin':'omit';
button.addEventListener('click',async()=>{
 button.disabled=true; status.textContent='Checking anonymous availability…';
 try {const response=await fetch('/api/status',{method:'GET',credentials:requestCredentials,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)}); if(!response.ok)throw new Error('Unavailable'); const data=await response.json(); if(data.available!==false)throw new Error('Unexpected response'); status.textContent='The anonymous endpoint responded; access is not verified. Sign in only when secure account access is offered.';}
 catch {status.textContent='Availability could not be verified. No live service is claimed.';}finally{button.disabled=false;}
});
