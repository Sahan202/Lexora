// Local translations for all 80 COCO object categories. No translation API.
export const objectLabels: Record<string, [string, string]> = {
  person: ["පුද්ගලයා", "நபர்"], bicycle: ["බයිසිකලය", "மிதிவண்டி"], car: ["මෝටර් රථය", "கார்"],
  motorcycle: ["යතුරුපැදිය", "மோட்டார் சைக்கிள்"], airplane: ["ගුවන් යානය", "விமானம்"], bus: ["බස් රථය", "பேருந்து"],
  train: ["දුම්රිය", "ரயில்"], truck: ["ලොරි රථය", "லாரி"], boat: ["බෝට්ටුව", "படகு"],
  "traffic light": ["මාර්ග සංඥා ආලෝකය", "போக்குவரத்து விளக்கு"], "fire hydrant": ["ගිනි නිවන ජල කණුව", "தீயணைப்பு நீர்க்குழாய்"],
  "stop sign": ["නවත්වන්න සංඥාව", "நிறுத்தக் குறியீடு"], "parking meter": ["වාහන නැවැත්වීමේ ගාස්තු මීටරය", "வாகன நிறுத்தக் கட்டணக் கருவி"],
  bench: ["බංකුව", "நீண்ட இருக்கை"], bird: ["කුරුල්ලා", "பறவை"], cat: ["බළලා", "பூனை"], dog: ["බල්ලා", "நாய்"],
  horse: ["අශ්වයා", "குதிரை"], sheep: ["බැටළුවා", "செம்மறியாடு"], cow: ["එළදෙන", "பசு"],
  elephant: ["අලියා", "யானை"], bear: ["වලසා", "கரடி"], zebra: ["සීබ්‍රා", "வரிக்குதிரை"], giraffe: ["ජිරාෆ්", "ஒட்டகச்சிவிங்கி"],
  backpack: ["පිටේ බෑගය", "முதுகுப்பை"], umbrella: ["කුඩය", "குடை"], handbag: ["අත් බෑගය", "கைப்பை"],
  tie: ["ටයි පටිය", "கழுத்துப்பட்டை"], suitcase: ["ගමන් මල්ල", "பயணப்பெட்டி"], frisbee: ["පියාඹන තැටිය", "பறக்கும் தட்டு"],
  skis: ["හිම මත ලිස්සන පටි", "பனிச்சறுக்குக் கட்டைகள்"], snowboard: ["හිම ලිස්සන පුවරුව", "பனிச்சறுக்குப் பலகை"],
  "sports ball": ["ක්‍රීඩා බෝලය", "விளையாட்டுப் பந்து"], kite: ["සරුංගලය", "பட்டம்"],
  "baseball bat": ["බේස්බෝල් පිත්ත", "பேஸ்பால் மட்டை"], "baseball glove": ["බේස්බෝල් අත්වැස්ම", "பேஸ்பால் கையுறை"],
  skateboard: ["රෝද සහිත ලිස්සන පුවරුව", "சறுக்குப் பலகை"], surfboard: ["රළ පැදීමේ පුවරුව", "அலைச்சறுக்குப் பலகை"],
  "tennis racket": ["ටෙනිස් පිත්ත", "டென்னிஸ் மட்டை"], bottle: ["බෝතලය", "பாட்டில்"],
  "wine glass": ["වයින් වීදුරුව", "ஒயின் குவளை"], cup: ["කෝප්පය", "கோப்பை"], fork: ["ගෑරුප්පුව", "முள்கரண்டி"],
  knife: ["පිහිය", "கத்தி"], spoon: ["හැන්ද", "கரண்டி"], bowl: ["බඳුන", "கிண்ணம்"],
  banana: ["කෙසෙල් ගෙඩිය", "வாழைப்பழம்"], apple: ["ඇපල් ගෙඩිය", "ஆப்பிள்"], sandwich: ["සැන්ඩ්විච්", "சாண்ட்விச்"],
  orange: ["දොඩම් ගෙඩිය", "ஆரஞ்சுப் பழம்"], broccoli: ["බ්‍රොකොලි", "ப்ரோக்கோலி"], carrot: ["කැරට්", "கேரட்"],
  "hot dog": ["හොට් ඩෝග්", "ஹாட் டாக்"], pizza: ["පීසා", "பீட்சா"], donut: ["ඩෝනට්", "டோனட்"], cake: ["කේක්", "கேக்"],
  chair: ["පුටුව", "நாற்காலி"], couch: ["සෝෆාව", "சோபா"], "potted plant": ["බඳුන්ගත පැළය", "தொட்டிச் செடி"],
  bed: ["ඇඳ", "படுக்கை"], "dining table": ["කෑම මේසය", "சாப்பாட்டு மேசை"], toilet: ["වැසිකිළි බඳුන", "கழிப்பறைக் கோப்பை"],
  tv: ["රූපවාහිනිය", "தொலைக்காட்சி"], laptop: ["ලැප්ටොප් පරිගණකය", "மடிக்கணினி"], mouse: ["පරිගණක මවුසය", "கணினிச் சுட்டி"],
  remote: ["දුරස්ථ පාලකය", "தொலை இயக்கி"], keyboard: ["යතුරුපුවරුව", "விசைப்பலகை"],
  "cell phone": ["ජංගම දුරකථනය", "கைப்பேசி"], microwave: ["මයික්‍රෝවේව් උදුන", "நுண்ணலை அடுப்பு"],
  oven: ["උදුන", "அடுப்பு"], toaster: ["පාන් ටෝස්ට් කරන යන්ත්‍රය", "ரொட்டி வாட்டி"], sink: ["සින්ක් එක", "கழுவும் தொட்டி"],
  refrigerator: ["ශීතකරණය", "குளிர்சாதனப் பெட்டி"], book: ["පොත", "புத்தகம்"], clock: ["ඔරලෝසුව", "கடிகாரம்"],
  vase: ["මල් බඳුන", "பூச்சாடி"], scissors: ["කතුර", "கத்தரிக்கோல்"], "teddy bear": ["ටෙඩි වලසා", "கரடி பொம்மை"],
  "hair drier": ["කෙස් වියළන යන්ත්‍රය", "முடி உலர்த்தி"], toothbrush: ["දත් බුරුසුව", "பல் தூரிகை"],
};

export function describeDetections(predictions: { class: string; score: number }[]) {
  const objects = predictions.filter(item => item.class !== "person" && Number.isFinite(item.score) && item.score >= 0.5 && objectLabels[item.class])
    .slice(0, 8).map(item => {
      const [sinhala, tamil] = objectLabels[item.class];
      return {
        english: item.class === "cell phone" ? "Mobile phone" : item.class.charAt(0).toUpperCase() + item.class.slice(1),
        sinhala, tamil, category: "Everyday object",
        certainty: (item.score >= 0.8 ? "high" : item.score >= 0.65 ? "medium" : "low") as "high" | "medium" | "low",
        description: item.class === "cell phone" ? "A mobile phone. This free model cannot determine its brand, exact model, or whether it runs iOS or Android." : "Detected on your device. The label is a model estimate and may be mistaken.",
      };
    });
  return {
    objects,
    note: objects.length ? "Free on-device detection supports 80 common object categories. Certainty is an estimate, not a guarantee." : "No supported objects detected. Try better lighting, move closer, or try a common object such as a phone, bottle, cup, or chair. This model cannot recognize everything.",
  };
}
