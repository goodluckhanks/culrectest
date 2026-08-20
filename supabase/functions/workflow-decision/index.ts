import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
Deno.serve(async (req) => {
 const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
 const token=req.headers.get('Authorization')?.replace('Bearer ','')
 if(!token)return new Response(JSON.stringify({error:'Authentication required'}),{status:401})
 const {data:{user}}=await admin.auth.getUser(token)
 if(!user)return new Response(JSON.stringify({error:'Authentication required'}),{status:401})
 const body=await req.json()
 const {data:profile}=await admin.from('profiles').select('role').eq('user_id',user.id).single()
 if(!profile)return new Response(JSON.stringify({error:'Profile not found'}),{status:403})
 const allowed:Record<string,Record<string,string>>={
  supervisor:{approve:'hod_review',reject:'rejected',correction:'correction_required'},
  hod:{approve:'secretariat_screening',reject:'rejected',correction:'correction_required'},
  secretariat:{approve:'reviewer_review',reject:'rejected',correction:'correction_required'},
  reviewer:{approve:'committee_review',reject:'rejected',correction:'correction_required'},
  committee_member:{approve:'approved',reject:'rejected',correction:'correction_required'}
 }
 const target=allowed[profile.role]?.[body.action]
 if(!target)return new Response(JSON.stringify({error:'Role cannot perform this action'}),{status:403})
 const {data:app,error}=await admin.from('ethics_applications').select('status').eq('id',body.applicationId).single()
 if(error)return new Response(JSON.stringify({error:error.message}),{status:400})
 const expected:Record<string,string>={supervisor:'supervisor_review',hod:'hod_review',secretariat:'secretariat_screening',reviewer:'reviewer_review',committee_member:'committee_review'}
 if(app.status!==expected[profile.role])return new Response(JSON.stringify({error:'Application is not at the required workflow stage'}),{status:409})
 await admin.from('ethics_applications').update({status:target}).eq('id',body.applicationId)
 await admin.from('workflow_actions').insert({application_id:body.applicationId,actor_user_id:user.id,actor_role:profile.role,action:body.action,from_status:app.status,to_status:target,comments:body.comments??null})
 await admin.from('audit_logs').insert({user_id:user.id,application_id:body.applicationId,action:'workflow_'+body.action,entity_type:'ethics_application',entity_id:body.applicationId,metadata:{role:profile.role,comments:body.comments??null}})
 return new Response(JSON.stringify({ok:true,status:target}),{headers:{'Content-Type':'application/json'}})
})
