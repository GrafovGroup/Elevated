'use strict'

// The SDK only owns the review form. The editable draft and unrelated plans
// are never serialized by Formspree.
function requestDelivery(editor,review){
  const send=$('#send'),edit=$('#correct'),clear=$('#clear')
  const heading=$('#review-title'),title=heading.textContent
  const buttonLabel=$('span',send),label=buttonLabel.textContent
  const success=$('#send-success'),error=$('#send-error'),note=$('#send-note')
  const field=key=>editor.elements.namedItem(key)
  const data={}
  let sending=false,sent=false,available=false,invalid=null

  function controls(){
    send.disabled=!available||sending||sent||review.hidden
    $('#forget').disabled=clear.disabled=edit.disabled=sending
    send.hidden=edit.hidden=note.hidden=sent
    success.hidden=!sent
    heading.textContent=sent?(fr?'Demande envoyée':'Request sent'):title
    buttonLabel.textContent=sending?(fr?'Envoi en cours…':'Sending…'):label
    review.setAttribute('aria-busy',String(sending))
  }
  function report(message,focus=true){
    error.textContent=message
    error.hidden=!message
    if(message&&focus)error.focus()
  }
  function clearInvalid(){
    if(!invalid)return
    invalid.removeAttribute('aria-invalid')
    invalid.removeAttribute('aria-describedby')
    $('#field-error')?.remove()
    invalid=null
  }
  function markInvalid(input,message){
    clearInvalid()
    invalid=input
    const hint=document.createElement('span')
    hint.id='field-error'
    hint.textContent=message
    input.setAttribute('aria-invalid','true')
    input.setAttribute('aria-describedby',hint.id)
    input.after(hint)
  }
  editor.addEventListener('input',e=>{if(e.target===invalid)clearInvalid()})
  editor.addEventListener('reset',clearInvalid)
  const uncertain=fr?'Impossible de confirmer l’envoi. Votre demande est conservée. Vérifiez votre connexion avant de réessayer.':'We couldn’t confirm delivery. Your request is saved in this tab. Check your connection before trying again.'
  const unavailable=fr?'Le service d’envoi est indisponible. Vous pouvez enregistrer une copie et réessayer plus tard.':'Sending is unavailable. You can save a copy and try again later.'
  function failure(){
    write('review','1')
    report(uncertain)
  }
  function rejected(context,result){
    const mapping={email:'email',name:'person',city:'city',province:'province',service:'service',message:'details'}
    const key=Object.keys(mapping).find(k=>result.getFieldErrors(k).length)
    if(result.getFormErrors().some(e=>['INACTIVE','FORM_NOT_FOUND','PROJECT_NOT_FOUND','BLOCKED'].includes(e.code))){
      write('review','1')
      return report(unavailable)
    }
    if(!key)return failure()
    const input=field(mapping[key])
    const name=input.parentElement.firstChild.textContent.trim()
    const message=key==='email'?(fr?'Vérifiez votre adresse courriel.':'Check your email address.'):(fr?'Vérifiez le champ « '+name+' ».':'Check the “'+name+'” field.')
    markInvalid(input,message)
    write('review','1')
    report(message+(fr?' Choisissez Modifier pour corriger votre demande.':' Choose Edit to correct your request.'))
  }
  review.addEventListener('submit',event=>{
    // Only an explicit click or keyboard activation of the final button can send.
    event.preventDefault()
    if(event.submitter!==send||send.disabled||review.hidden||sent||sending||invalid){
      event.stopImmediatePropagation()
      if(invalid&&!review.hidden)error.focus()
    }
  },true)
  if(!review.hasAttribute('data-preview')&&typeof window.formspree==='function'){
    const endpoint=new URL(review.action)
    window.formspree('initForm',{
      formElement:review,formId:endpoint.pathname.split('/').pop(),origin:endpoint.origin,
      useDefaultStyles:false,data,
      onInit(){available=true;controls()},
      disable(){sending=true;controls()},
      enable(){sending=false;controls()},
      onSubmit(){
        report('')
        $('#copy-status').textContent=''
        write('review','pending')
      },
      onSuccess(context,result){
        if(result.kind!=='success')return failure()
        sent=true
        write('review','sent')
        controls()
        heading.focus()
      },
      onError:rejected,
      onFailure:failure
    })
  }
  return {
    prepare(state){
      sent=state==='sent'
      controls()
      report('')
      if(review.hidden){
        for(const key of Object.keys(data))delete data[key]
        return
      }
      // Capture exactly the human-readable rows rendered for the visitor,
      // including any reviewed planning brief, before the send button is used.
      const service=field('service').selectedOptions[0].textContent
      Object.assign(data,{
        subject:'Elevated.ca — '+service+' · '+field('province').value,
        name:field('person').value.trim(),email:field('email').value.trim(),
        language:document.documentElement.lang,service,
        city:field('city').value.trim(),province:field('province').value,
        message:all('dl dt',review).map(dt=>dt.textContent+'\n'+dt.nextElementSibling.textContent).join('\n\n')
      })
      if(!available&&!sent&&!review.hasAttribute('data-preview'))report(unavailable,false)
      if(state==='pending'&&!sending)report(uncertain,false)
    },
    editTarget(){return invalid||field('service')},
    isSending(){return sending}
  }
}

