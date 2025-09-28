gsap.registerPlugin(ScrollTrigger);

// Animate panels on scroll
gsap.utils.toArray('.dark-panel, .hero-section').forEach(section => {
  gsap.from(section, {
    scrollTrigger: {
      trigger: section,
      start: "top 85%",
      toggleActions: "play none none reverse"
    },
    opacity: 0,
    y: 44,
    duration: 1,
    ease: "power3.out"
  });
});

const input = document.getElementById('input');
const outputContainer = document.getElementById('output-container');
const processBtn = document.getElementById('processBtn');
const synonymCache = new Map();

async function fetchSynonyms(word) {
  if (synonymCache.has(word)) return synonymCache.get(word);
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    if (!res.ok) { synonymCache.set(word, null); return null; }
    const data = await res.json();
    let syns = [];
    for(let e of data) for(let m of e.meanings) for(let d of m.definitions)
      if(d.synonyms) syns.push(...d.synonyms);
    syns = [...new Set(syns)];
    synonymCache.set(word, syns.length ? syns : null);
    return syns.length ? syns : null;
  } catch { synonymCache.set(word, null); return null; }
}

processBtn.addEventListener('click', async () => {
  const text = input.value.trim();
  if(!text) { outputContainer.style.display = 'none'; return; }
  processBtn.disabled = true; processBtn.textContent = "Humanizing...";
  const words = text.match(/\b\w+\b/g) || [];
  const uniqueWords = [...new Set(words.map(w => w.toLowerCase()))];
  const synonymsList = await Promise.all(uniqueWords.map(w => fetchSynonyms(w)));
  const synonymMap = new Map();
  uniqueWords.forEach((w,i) => synonymMap.set(w,synonymsList[i]?synonymsList[i][0]:null));
  let humanized = text.replace(/\b(\w+)\b/g, m => {
    const lw = m.toLowerCase();
    if(synonymMap.get(lw)) {
      let sym = synonymMap.get(lw);
      if (m[0] === m[0].toUpperCase())
        return sym.charAt(0).toUpperCase() + sym.slice(1);
      return sym;
    }
    return m;
  });
  outputContainer.textContent = humanized;
  outputContainer.style.display = 'block';
  outputContainer.focus();
  gsap.fromTo(outputContainer, {opacity: 0, y: 30}, {opacity:1, y:0, duration: 0.9, ease: "power3.out"});
  processBtn.disabled = false; processBtn.textContent = "Humanize My Text";
});

// Contact dummy submit (prevent reload)
document.querySelector('.contact-form').addEventListener('submit', e => {
  e.preventDefault();
  alert("Message sent! (Demo only)");
});
