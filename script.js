const COHERE_API_KEY = "2D48YTVXuSwJFKX6ublMkdGDSiUDn2kZOJPijs0P"; // 🔐 Replace this with your Cohere key

async function fetchJobSkills() {
  const jobLink = document.getElementById("jobLink").value.trim();
  const resultBox = document.getElementById("resultBox");
  resultBox.innerHTML = "⏳ Fetching job description...";

  if (!jobLink.startsWith("http")) {
    resultBox.innerHTML = "❌ Please enter a valid job URL (starting with http)";
    return;
  }

  try {
    const websiteText = await fetchWebsiteText(jobLink);
    const skills = await getSkillsFromCohere(websiteText);
    resultBox.innerHTML = `<strong>Skills Required:</strong><ul>${skills.map(skill => `<li>${skill}</li>`).join('')}</ul>`;
  } catch (error) {
    console.error("Error:", error);
    resultBox.innerHTML = "❌ Error: " + error.message;
  }
}

// Fetch raw job description text from the URL
async function fetchWebsiteText(url) {
  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
  const response = await fetch(proxyUrl);
  if (!response.ok) throw new Error("Failed to fetch website content.");
  const html = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.body.innerText.slice(0, 4000); // Limit to 4000 chars for safety
}

// Use Cohere to extract skills from job description
async function getSkillsFromCohere(text) {
  const prompt = `
Extract all the skills, tools, or technologies required in this job description:
---
${text}
---
Please return a bullet-point list of the required skills only.
`;

  const response = await fetch("https://api.cohere.ai/v1/generate", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${COHERE_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "command",
      prompt: prompt,
      max_tokens: 300,
      temperature: 0.3
    })
  });

  const data = await response.json();

  if (data.generations && data.generations.length > 0) {
    const content = data.generations[0].text;
    return content
      .split("\n")
      .filter(line => line.trim())
      .map(line => line.replace(/^[-•]\s*/, "").trim());
  } else {
    throw new Error("No skills extracted. Try a different job link.");
  }
}

