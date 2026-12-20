const cases={one:'Hold. The route changed but the carrier has not confirmed it. Ask for a current dispatch receipt.',two:'Ready for human review. The signed route and carrier receipt agree. A reviewer must still decide.'};
function reply(message){
 const text=message.trim().toLowerCase().replace(/[.!?]$/,'');
 if(/^(case )?(one|1)$/.test(text))return cases.one;
 if(/^(case )?(two|2)$/.test(text))return cases.two;
 return 'This line only explains synthetic examples. Say case one or case two. No action will be taken.';
}
module.exports=reply;
