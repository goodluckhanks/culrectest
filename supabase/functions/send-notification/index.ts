import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
Deno.serve(async(req)=>{
 const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
 const token=req.headers.get('Authorization')?.replace('Bearer ','');if(!token)return new Response('Unauthorized',{status:401})
 const {data:{user}}=await admin.auth.getUser(token);if(!user)return new Response('Unauthorized',{status:401})
 const body=await req.json()
 // Email provider integration belongs here. Keep the function server-side so provider keys are never exposed.
 await admin.from('audit_logs').insert({user_id:user.id,action:'notification_queued',entity_type:'notification',metadata:{to:body.to,subject:body.subject}})
 return new Response(JSON.stringify({ok:true,queued:true}),{headers:{'Content-Type':'application/json'}})
})
