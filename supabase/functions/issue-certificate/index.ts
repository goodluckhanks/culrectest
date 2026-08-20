import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
Deno.serve(async (req)=>{
 const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
 const token=req.headers.get('Authorization')?.replace('Bearer ','');if(!token)return new Response(JSON.stringify({error:'Authentication required'}),{status:401})
 const {data:{user}}=await admin.auth.getUser(token);if(!user)return new Response(JSON.stringify({error:'Authentication required'}),{status:401})
 const {data:profile}=await admin.from('profiles').select('role').eq('user_id',user.id).single()
 if(!profile||!['secretariat','admin'].includes(profile.role))return new Response(JSON.stringify({error:'Forbidden'}),{status:403})
 const {applicationId}=await req.json()
 const {data:app}=await admin.from('ethics_applications').select('status').eq('id',applicationId).single()
 if(!app||app.status!=='approved')return new Response(JSON.stringify({error:'Application must be approved before certificate issuance'}),{status:409})
 const year=new Date().getFullYear()
 const {count}=await admin.from('certificates').select('*',{count:'exact',head:true})
 const no=`CULREC/${year}/${String((count??0)+1).padStart(4,'0')}`
 const {data:cert,error}=await admin.from('certificates').insert({application_id:applicationId,certificate_no:no,issued_by:user.id}).select().single()
 if(error)return new Response(JSON.stringify({error:error.message}),{status:400})
 await admin.from('ethics_applications').update({status:'certificate_issued'}).eq('id',applicationId)
 await admin.from('audit_logs').insert({user_id:user.id,application_id:applicationId,action:'certificate_issued',entity_type:'certificate',entity_id:cert.id,metadata:{certificate_no:no}})
 return new Response(JSON.stringify({ok:true,certificate:cert}),{headers:{'Content-Type':'application/json'}})
})
