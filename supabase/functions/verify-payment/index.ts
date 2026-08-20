import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
Deno.serve(async (req) => {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {global:{headers:{Authorization:req.headers.get('Authorization') ?? ''}}})
  const { data:{user} } = await supabase.auth.getUser()
  if(!user) return new Response(JSON.stringify({error:'Authentication required'}),{status:401})
  const body=await req.json()
  const {data:profile}=await supabase.from('profiles').select('role').eq('user_id',user.id).single()
  if(!profile || !['secretariat','admin'].includes(profile.role)) return new Response(JSON.stringify({error:'Forbidden'}),{status:403})
  const status=body.status
  if(!['verified','rejected','correction_required'].includes(status)) return new Response(JSON.stringify({error:'Invalid payment status'}),{status:400})
  const {data:payment,error}=await supabase.from('application_payments').select('application_id').eq('id',body.paymentId).single()
  if(error) return new Response(JSON.stringify({error:error.message}),{status:400})
  await supabase.from('application_payments').update({status,verified_by:user.id,verified_at:new Date().toISOString(),verification_note:body.note??null}).eq('id',body.paymentId)
  if(status==='verified'){
    await supabase.from('ethics_applications').update({status:'supervisor_review'}).eq('id',payment.application_id)
  }
  await supabase.from('audit_logs').insert({user_id:user.id,application_id:payment.application_id,action:'payment_'+status,entity_type:'application_payment',entity_id:body.paymentId,metadata:{note:body.note??null}})
  return new Response(JSON.stringify({ok:true}),{headers:{'Content-Type':'application/json'}})
})
