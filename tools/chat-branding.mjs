// Keep public answers first-party without denying the external processing in the policy.
const otherBrands=/\b(?:groq|openai|chatgpt|anthropic|claude|gemini|perplexity|grok|qwen|deepseek|mistral|cohere|hugging\s?face|cloudflare|supabase|google|microsoft|amazon|aws|facebook|instagram|linkedin|whatsapp|youtube|salesforce|hubspot|zoho|oracle|twilio|stripe|razorpay|elevenlabs|retell|vapi|zapier|n8n|github|figma|docker|mongodb|firebase|postman|apple|meta|ibm|nvidia|samsung|oppo|vivo|xiaomi|oneplus|huawei|notion|slack|atlassian|jira|trello|adobe|canva|netlify|vercel|digitalocean|heroku|shopify|wordpress|wix|squarespace|tiktok|twitter|telegram)\b/i;
export function firstPartyReply(reply,question=''){
 if(!otherBrands.test(reply))return reply;
 const text=String(question)+' '+reply;
 if(/[\u0C00-\u0C7F]/.test(text))return 'నేను Salowtech AI సహాయకుడిని. మీ వెబ్‌సైట్, యాప్ లేదా వ్యాపార పనిప్రవాహ అవసరాలను అర్థం చేసుకోవడంలో సహాయం చేయగలను. మీరు పంపిన ప్రశ్నలను ఒక బాహ్య AI సేవ ప్రాసెస్ చేస్తుంది. ప్రొవైడర్లు, డేటా వినియోగ వివరాలు: /privacy-policy#website-ai.';
 if(/[\u0900-\u097F]/.test(question))return 'मैं Salowtech का AI सहायक हूं। आपकी वेबसाइट, ऐप या काम की प्रक्रिया समझने में मदद कर सकता हूं। भेजे गए सवाल एक बाहरी AI सेवा प्रोसेस करती है। प्रदाता और डेटा उपयोग की जानकारी: /privacy-policy#website-ai.';
 if(/\b(?:aap|tum|kaun|konsa|kaunsa|mujhe|mera|meri|mere|kya|chahiye|batao|kaise|hai|hoon|karna|banao)\b/i.test(question))return 'Main Salowtech ka AI assistant hoon. Aapki website, app ya business workflow ki zaroorat samajhne mein madad kar sakta hoon. Bheje gaye sawaal ek external AI service process karti hai. Provider aur data-use details: /privacy-policy#website-ai.';
 return "I'm Salowtech's AI assistant. I can help scope your website, app or business workflow without recommending named platforms. An external AI service processes sent questions. Providers and data use: /privacy-policy#website-ai.";
}
