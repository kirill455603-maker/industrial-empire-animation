// Draft original wordmark/CTA; not an approved brand asset.
export const END_CARD=Object.freeze({
 width:1080,height:1920,fps:30,duration:90,
 title:'INDUSTRIAL EMPIRE',subtitle:'Заводские будни',
 cta:'Следи за заводскими буднями',
 status:'REVIEW_ONLY',publicationApproved:false,logoApproved:false
});
export function sampleEndCard(frame){
 if(!Number.isInteger(frame)||frame<0||frame>=END_CARD.duration)throw new RangeError('Invalid end-card frame');
 const t=Math.min(1,frame/24),e=t*t*(3-2*t);
 // All text is visible from the first frame; animate only the accent.
 return {gearAngle:-24+24*e,underlineWidth:180+420*e,settled:frame>=24};
}
