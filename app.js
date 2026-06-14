// ============================================================================
// STATE & APPLICATION CONFIGURATION
// ============================================================================
const state = {
    selectedPersona: 'explorer', // explorer, donor, volunteer, help
    activeTab: 'calculator',     // calculator, planner, matcher
    apiKey: localStorage.getItem('gemini_api_key') || '',
    chatHistory: [],
    isChatOpen: false,
    isGenerating: false
};

// Target causes info for the Impact Calculator
const CAUSES_DATA = {
    education: {
        title: "Children's Holistic Education",
        unitCost: 500, // INR per child per month
        unitLabel: "Month of Education",
        actionText: "provides textbooks, school bags, notebooks, and after-school tuition for rural children."
    },
    nutrition: {
        title: "Nutrition & Food Security Drive",
        unitCost: 35, // INR per meal
        unitLabel: "Nutritious Meals",
        actionText: "supplies hot, freshly-cooked meals consisting of rice, lentils, and vegetables to families in slum areas."
    },
    empowerment: {
        title: "Women Skill Development",
        unitCost: 1500, // INR per training kit + support
        unitLabel: "Women Trained",
        actionText: "finances sewing machines, computer literacy modules, and beauty wellness kits for girls seeking financial independence."
    },
    health: {
        title: "Healthcare & Hygiene Kits",
        unitCost: 250, // INR per kit
        unitLabel: "Hygiene Kits",
        actionText: "delivers sanitary pads, soaps, toothbrushes, masks, and basic medical supplies to marginalized women."
    }
};

// Persona configuration details (colors, details, suggestion chips)
const PERSONAS_CONFIG = {
    explorer: {
        bodyClass: 'persona-explorer',
        accentColor: '#818CF8',
        heroTitle: 'Giving <span class="gradient-text">Wings</span> to the Underprivileged',
        heroDesc: 'Welcome to the NayePankh Foundation AI Hub. We are a student-run NGO working at the grassroots level in India. Use our integrated AI features below to plan campaigns, analyze social impact, or create volunteering schedules.',
        insight: 'Welcome! You are browsing in general exploration mode. Choose a specific perspective above to tailor the hub for your goal.',
        suggestions: [
            "Tell me about NayePankh Foundation",
            "What projects do you run?",
            "How do I join the team?"
        ],
        initiatives: [
            { icon: '🎒', title: 'Holistic Education', desc: 'Running evening classes and supplying school kits to street and slum children in Uttar Pradesh.', action: 'Explore Education Drives' },
            { icon: '🍲', title: 'Food & Nutrition Drives', desc: 'Distributing warm, hygienic meals to workers, beggars, and kids who lack access to three square meals.', action: 'See Feeding Camps' },
            { icon: '🩺', title: 'Hygiene & Health Campaigns', desc: 'Promoting sanitary hygiene, distributing pads, and raising health awareness in rural areas.', action: 'Learn about Health Drives' }
        ]
    },
    donor: {
        bodyClass: 'persona-donor',
        accentColor: '#F59E0B',
        heroTitle: 'Make an <span class="gradient-text">AI-Verified</span> Difference',
        heroDesc: 'Your contributions fuel immediate, transparent change. Use the AI Impact Calculator below to see how your funds turn into meals, textbooks, and hygiene resources, or co-create a matching campaign.',
        insight: 'Thank you for visiting as a donor! Our campaigns are 80G tax-exempted. Use the calculator to see the direct translation of your funds.',
        suggestions: [
            "Is my donation tax-exempt (80G)?",
            "How does NayePankh ensure transparency?",
            "What causes need urgent funding right now?"
        ],
        initiatives: [
            { icon: '🎓', title: 'Sponsor a Child Education', desc: 'Just ₹500 a month funds a child\'s complete education, stationary, and mentoring support.', action: 'Sponsor Today' },
            { icon: '🍲', title: 'Feed 100 Children Camp', desc: 'Fund a community kitchen drive in slums to distribute freshly cooked nutritional meals.', action: 'Fund Food Drive' },
            { icon: '🧵', title: 'Empower a Woman through Skills', desc: 'Provide a sewing machine and design vocational course kit to a single mother.', action: 'Gift a Sewing Machine' }
        ]
    },
    volunteer: {
        bodyClass: 'persona-volunteer',
        accentColor: '#14B8A6',
        heroTitle: 'Design Your <span class="gradient-text">Volunteering Journey</span>',
        heroDesc: 'Apply your digital or physical skills. Input your availability in the AI Volunteer Planner below, and let the assistant outline a schedule of tasks aligning with NayePankh remote internships.',
        insight: 'We love our volunteers! We offer certificates and letters of recommendation. Draft a volunteering plan below to align your interests.',
        suggestions: [
            "What is the fundraising internship?",
            "Can I volunteer virtually (work from home)?",
            "Do I get a certificate for my internship?"
        ],
        initiatives: [
            { icon: '📢', title: 'Fundraising Internships', desc: 'Our famous remote program teaching lead generation, pitch writing, and social campaigns.', action: 'Apply for Internship' },
            { icon: '📱', title: 'Social Media Ambassador', desc: 'Help design graphics, write captions, and distribute campaigns to raise awareness online.', action: 'Become an Ambassador' },
            { icon: '🏫', title: 'Teaching Volunteer', desc: 'Teach basic English, mathematics, or science online or on-ground to underprivileged kids.', action: 'Register as Teacher' }
        ]
    },
    help: {
        bodyClass: 'persona-help',
        accentColor: '#10B981',
        heroTitle: 'Access <span class="gradient-text">Community Support</span> & Aid',
        heroDesc: 'NayePankh is here to help. If you or someone you know needs academic assistance, vocational skill development workshops, health aids, or self-defense classes, let us know.',
        insight: 'We are here to support. Explore learning portals, register for vocational sewing centers, or reach out directly to request aid campaigns.',
        suggestions: [
            "How can I register for free skill development?",
            "Are there educational resources available?",
            "How can my community request a food drive?"
        ],
        initiatives: [
            { icon: '🧵', title: 'Free Sewing Centers', desc: 'Admitting rural women into our vocational centers for tailoring, cutting, and micro-business.', action: 'Join Sewing Center' },
            { icon: '🎒', title: 'Free Evening Tuition', desc: 'Providing remedial classes and support for students preparing for state school boards.', action: 'Enroll in Classes' },
            { icon: '🚨', title: 'Hygiene & Aid Requests', desc: 'Contact our community officers to request health checks or dry ration distribution in your locality.', action: 'Submit Aid Request' }
        ]
    }
};

// ============================================================================
// INITIALIZATION
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    // Check if API key is stored and configure UI
    updateApiKeyStatusUI();
    
    // Setup event listeners for settings modal
    const openSettingsBtn = document.getElementById("open-settings-btn");
    const closeSettingsBtn = document.getElementById("close-settings-btn");
    const settingsModal = document.getElementById("settings-modal");
    
    if (openSettingsBtn && settingsModal) {
        openSettingsBtn.addEventListener("click", () => {
            document.getElementById("gemini-key-input").value = state.apiKey;
            settingsModal.classList.add("active");
        });
    }
    
    if (closeSettingsBtn && settingsModal) {
        closeSettingsBtn.addEventListener("click", () => {
            settingsModal.classList.remove("active");
        });
    }

    // Close settings if clicking overlay
    settingsModal.addEventListener("click", (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove("active");
        }
    });

    // Populate initial chatbot history
    clearChat();
}

// ============================================================================
// API KEY HANDLING
// ============================================================================
function updateApiKeyStatusUI() {
    const apiIndicator = document.getElementById("api-status-indicator");
    const indicatorText = apiIndicator.querySelector(".indicator-text");
    
    if (state.apiKey) {
        apiIndicator.className = "api-indicator live";
        indicatorText.innerText = "Gemini Live Mode";
    } else {
        apiIndicator.className = "api-indicator simulated";
        indicatorText.innerText = "Simulation Mode";
    }
}

function saveApiKey() {
    const keyInput = document.getElementById("gemini-key-input").value.trim();
    state.apiKey = keyInput;
    localStorage.setItem('gemini_api_key', keyInput);
    updateApiKeyStatusUI();
    document.getElementById("settings-modal").classList.remove("active");
    showToast("API Key saved successfully! AI functions will now run live.", "success");
    
    // Inform the chatbot
    appendBotMessage(`System: Live API connection enabled! I'll now reply using Gemini 2.5 Flash.`);
}

function clearApiKey() {
    state.apiKey = '';
    localStorage.removeItem('gemini_api_key');
    document.getElementById("gemini-key-input").value = '';
    updateApiKeyStatusUI();
    document.getElementById("settings-modal").classList.remove("active");
    showToast("API Key removed. Reverting to Simulation Mode.", "info");
    
    // Inform the chatbot
    appendBotMessage(`System: Reverted to Local Simulation Mode. I'll reply using pre-loaded NGO knowledge.`);
}

function toggleApiKeyVisibility() {
    const keyInput = document.getElementById("gemini-key-input");
    const toggleBtn = keyInput.nextElementSibling;
    if (keyInput.type === "password") {
        keyInput.type = "text";
        toggleBtn.innerText = "Hide";
    } else {
        keyInput.type = "password";
        toggleBtn.innerText = "Show";
    }
}

// ============================================================================
// PERSONA NAVIGATION & RENDERING
// ============================================================================
function selectPersona(persona) {
    state.selectedPersona = persona;
    
    // 1. Immediate visual response: change theme classes and dismiss welcome overlay
    document.body.className = '';
    const config = PERSONAS_CONFIG[persona];
    document.body.classList.add(config.bodyClass);
    document.getElementById("persona-select").value = persona;
    
    const welcomeModal = document.getElementById("welcome-modal");
    if (welcomeModal.classList.contains("active")) {
        welcomeModal.classList.remove("active");
    }

    // 2. Defer heavy DOM rendering and card creation to the next paint cycle to improve INP
    requestAnimationFrame(() => {
        setTimeout(() => {
            // Update Hero Content
            document.getElementById("hero-title").innerHTML = config.heroTitle;
            document.getElementById("hero-desc").innerText = config.heroDesc;
            document.getElementById("persona-insight-text").innerText = config.insight;

            // Update showcase section header & cards dynamically
            renderInitiativeCards();

            // Populate chatbot suggestion chips based on new persona
            renderChatSuggestions();
            
            // Pre-inject persona context to chatbot
            let personaName = persona === 'help' ? 'Support Seeker' : persona.charAt(0).toUpperCase() + persona.slice(1);
            showToast(`Persona switched to: ${personaName}`, "success");
            
            // Trigger tab switch to relevant tool depending on persona
            if (persona === 'donor') {
                switchTab('calculator');
            } else if (persona === 'volunteer') {
                switchTab('planner');
            } else if (persona === 'help') {
                switchTab('matcher');
            }
        }, 0);
    });
}

function changePersonaFromHeader(val) {
    selectPersona(val);
}

function showWelcomeModal() {
    document.getElementById("welcome-modal").classList.add("active");
}

function renderInitiativeCards() {
    const showcaseGrid = document.getElementById("showcase-grid");
    const showcaseTitle = document.getElementById("showcase-title");
    const showcaseDesc = document.getElementById("showcase-desc");
    
    const config = PERSONAS_CONFIG[state.selectedPersona];
    
    showcaseTitle.innerText = `Tailored Opportunities`;
    showcaseDesc.innerText = `Below are campaigns and actions relevant to your selected role:`;
    
    showcaseGrid.innerHTML = '';
    
    config.initiatives.forEach(item => {
        const card = document.createElement("div");
        card.className = "initiative-card animate-fade-in";
        
        // Map icon or generated image based on campaign keywords
        let visualHTML = '';
        const titleL = item.title.toLowerCase();
        if (titleL.includes("education") || titleL.includes("sponsor") || titleL.includes("school") || titleL.includes("teach")) {
            visualHTML = `<div class="card-image-box"><img src="education_campaign.png" alt="Education Campaign" width="350" height="150" loading="lazy"></div>`;
        } else if (titleL.includes("food") || titleL.includes("nutrition") || titleL.includes("meal") || titleL.includes("kitchen") || titleL.includes("feed")) {
            visualHTML = `<div class="card-image-box"><img src="food_camp.png" alt="Food Camp" width="350" height="150" loading="lazy"></div>`;
        } else if (titleL.includes("women") || titleL.includes("sewing") || titleL.includes("empower") || titleL.includes("livelihood")) {
            visualHTML = `<div class="card-image-box"><img src="women_empowerment.png" alt="Women Empowerment" width="350" height="150" loading="lazy"></div>`;
        } else if (titleL.includes("tuition") || titleL.includes("evening")) {
            visualHTML = `<div class="card-image-box"><img src="evening_tuition.png" alt="Free Evening Tuition" width="350" height="150" loading="lazy"></div>`;
        } else if (titleL.includes("hygiene") || titleL.includes("health") || titleL.includes("aid request")) {
            visualHTML = `<div class="card-image-box"><img src="hygiene_camp.png" alt="Hygiene & Aid" width="350" height="150" loading="lazy"></div>`;
        } else if (titleL.includes("fundraising") || titleL.includes("internship")) {
            visualHTML = `<div class="card-image-box"><img src="fundraising_internship.png" alt="Fundraising Internship" width="350" height="150" loading="lazy"></div>`;
        } else if (titleL.includes("ambassador") || titleL.includes("social media")) {
            visualHTML = `<div class="card-image-box"><img src="social_media_ambassador.png" alt="Social Media Ambassador" width="350" height="150" loading="lazy"></div>`;
        } else {
            visualHTML = `<div class="card-icon-box">${item.icon}</div>`;
        }
        
        card.innerHTML = `
            ${visualHTML}
            <h4>${item.title}</h4>
            <p>${item.desc}</p>
            <button class="card-action-btn" onclick="handleCardAction('${item.title}')">
                <span>${item.action}</span>
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
        `;
        
        showcaseGrid.appendChild(card);
    });
}

function handleCardAction(title) {
    if (title.includes("Sponsor") || title.includes("Food Drive") || title.includes("Sewing Machine")) {
        switchTab('calculator');
        scrollToElement('#ai-playground');
        if (title.includes("Sponsor")) {
            document.getElementById("cause-select").value = "education";
            setDonation(5000);
        } else if (title.includes("Food Drive")) {
            document.getElementById("cause-select").value = "nutrition";
            setDonation(15000);
        } else {
            document.getElementById("cause-select").value = "empowerment";
            setDonation(30000);
        }
    } else if (title.includes("Internship") || title.includes("Ambassador") || title.includes("Teacher")) {
        switchTab('planner');
        scrollToElement('#ai-playground');
        
        // Check corresponding skills
        const skillsCheckboxes = document.getElementsByName("volunteer-skills");
        skillsCheckboxes.forEach(cb => {
            if (title.includes("Internship") && cb.value.includes("Fundraising")) cb.checked = true;
            else if (title.includes("Ambassador") && cb.value.includes("Social Media")) cb.checked = true;
            else if (title.includes("Teacher") && cb.value.includes("Teaching")) cb.checked = true;
        });
    } else {
        switchTab('matcher');
        scrollToElement('#ai-playground');
        if (title.includes("Sewing")) {
            document.getElementById("story-topic").value = "women-livelihood";
            document.getElementById("story-details").value = "Single mother learning tailoring, sewing machines distribution, earning livelihood";
        } else if (title.includes("Evening")) {
            document.getElementById("story-topic").value = "slum-education";
            document.getElementById("story-details").value = "Tutoring program, preparing for exams, digital library access";
        }
    }
}

// ============================================================================
// TAB CONTROLLER
// ============================================================================
function switchTab(tabId) {
    state.activeTab = tabId;
    
    // Update buttons
    const buttons = document.querySelectorAll(".tab-btn");
    buttons.forEach(btn => {
        if (btn.getAttribute("data-tab") === tabId) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
    
    // Update panels
    const panels = document.querySelectorAll(".tab-panel");
    panels.forEach(panel => {
        if (panel.id === `tab-${tabId}`) {
            panel.classList.add("active");
        } else {
            panel.classList.remove("active");
        }
    });
}

// ============================================================================
// IMPACT CALCULATOR HANDLERS
// ============================================================================
function updateDonationInput(val) {
    document.getElementById("donation-amount").value = val;
}

function updateDonationSlider(val) {
    // Cap minimum or maximum
    let amount = parseInt(val) || 0;
    if (amount < 100) amount = 100;
    document.getElementById("donation-range").value = amount;
}

function setDonation(val) {
    document.getElementById("donation-amount").value = val;
    document.getElementById("donation-range").value = val;
}

// ============================================================================
// AI API LOGIC (GEMINI CALL & MOCK FALLBACKS)
// ============================================================================

// Core client API dispatcher
async function callAI(systemPrompt, userPrompt) {
    if (state.apiKey) {
        try {
            const isLocal = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
            let url = `/api/gemini`;
            let requestBody;
            
            if (isLocal) {
                requestBody = {
                    apiKey: state.apiKey,
                    payload: {
                        contents: [
                            {
                                role: "user",
                                parts: [{ text: `${systemPrompt}\n\nUser Input: ${userPrompt}` }]
                            }
                        ],
                        generationConfig: {
                            temperature: 0.7,
                            maxOutputTokens: 2500
                        }
                    }
                };
            } else {
                url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.apiKey}`;
                requestBody = {
                    contents: [
                        {
                            role: "user",
                            parts: [{ text: `${systemPrompt}\n\nUser Input: ${userPrompt}` }]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2500
                    }
                };
            }
            
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });
            
            if (!response.ok) {
                const errData = await response.json();
                const errMsg = errData.error?.message || "HTTP Error";
                const err = new Error(errMsg);
                err.status = response.status;
                throw err;
            }
            
            const data = await response.json();
            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error("Gemini API Error:", error);
            if (error.status === 429 || error.status === 503) {
                showToast("Gemini API is busy (rate-limit / overload). Running in simulation mode...", "warning");
            } else {
                showToast(`Gemini Key failed: ${error.message || "Network Error"}`, "error");
            }
            return null; // Signals to use mock fallback
        }
    }
    return null; // Default to simulation mode
}

// 1. GENERATE IMPACT
async function generateImpactAnalysis() {
    const cause = document.getElementById("cause-select").value;
    const amount = parseInt(document.getElementById("donation-amount").value) || 0;
    
    if (amount <= 0) {
        showToast("Please enter a valid donation amount.", "error");
        return;
    }

    // Show loading
    const placeholder = document.getElementById("calculator-placeholder");
    const results = document.getElementById("calculator-results");
    placeholder.innerHTML = `
        <div class="typing-bubble">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        </div>
        <h4>PankhAI is calculating...</h4>
    `;
    placeholder.classList.remove("hidden");
    results.classList.add("hidden");

    const causeConfig = CAUSES_DATA[cause];
    const metricCount = Math.floor(amount / causeConfig.unitCost);
    const duration = amount >= 20000 ? "1 Year" : amount >= 8000 ? "6 Months" : amount >= 3000 ? "3 Months" : "1 Month";
    
    const systemPrompt = `You are the AI Impact Architect for NayePankh Foundation, a registered NGO in India (12A & 80G tax exemption).
A donor wants to donate ₹${amount} INR towards "${causeConfig.title}". 
Quantitatively, this translates to feeding or equipping ${metricCount} ${causeConfig.unitLabel} over a sustained period of ${duration}.
Write a heartwarming thank-you note from one of the children or mothers supported by this drive. Make the letter sound personal, showing details of local slum conditions or schools in India. Mention NayePankh Foundation. Keep it under 180 words. No Markdown formatting inside the letter body (plain paragraphs only).`;

    const userPrompt = `Cause: ${causeConfig.title}. Amount: ₹${amount} INR. Sustained Impact: ${metricCount} ${causeConfig.unitLabel} over ${duration}.`;
    
    let generatedText = await callAI(systemPrompt, userPrompt);
    
    // If live call returns null or fails, use simulation fallback
    if (!generatedText) {
        generatedText = generateMockImpactLetter(cause, amount, metricCount, duration);
    }

    // Set UI metrics
    document.getElementById("calc-metric-val").innerText = metricCount > 0 ? metricCount.toLocaleString() : "1";
    document.getElementById("calc-metric-lbl").innerText = causeConfig.unitLabel;
    document.getElementById("calc-metric-duration").innerText = duration;
    
    // Set letter text
    document.getElementById("calc-letter-text").innerText = generatedText;

    // Show results
    placeholder.classList.add("hidden");
    results.classList.remove("hidden");
    
    // Reset placeholder state for future actions
    placeholder.innerHTML = `
        <div class="placeholder-icon">🌱</div>
        <h4>Ready for Evaluation</h4>
        <p>Select a cause and donation amount, then click 'Analyze Impact' to view AI-generated projections.</p>
    `;
    
    showToast("Impact analysis updated!", "success");
}

function generateMockImpactLetter(cause, amount, count, duration) {
    const names = ["Aarav", "Kajal", "Rajesh", "Priya", "Amit", "Karan", "Suman"];
    const name = names[Math.floor(Math.random() * names.length)];
    
    if (cause === 'education') {
        return `Dear Donor,
        
My name is ${name}. I study in class 4 at NayePankh's evening learning center. Before NayePankh opened this classroom in our colony, I had to stay home to help clean dishes because my family couldn't afford school books or fees. 
With your support of ₹${amount}, they bought me a beautiful blue backpack, brand new notebooks, and pencil boxes. I can now solve double-digit additions and read Hindi books! 
NayePankh teachers teach us with so much love every evening. Your help ensures children like me get school kits for the next ${duration}. Thank you for giving us wings!
        
With love,
${name}`;
    } else if (cause === 'nutrition') {
        return `Respected Donor,
        
I am writing to express my deepest gratitude. I work as a daily wage laborer on construction sites near Kanpur. On days when we don't find work, it becomes very difficult to put food on the plate for my three children.
Your donation of ₹${amount} has supported the NayePankh community kitchen drive. Because of you, we received ${count} hot, healthy meals of dal, rice, and fresh subji in our slum block. 
Seeing my children eat till their stomachs are full gives me immense relief. May God bless you for your generosity during these difficult months.
        
Pranam and thanks,
Savitri Devi (Beneficiary)`;
    } else if (cause === 'empowerment') {
        return `Dear Supporter,
        
My name is ${name} and I am 19 years old. Living in the rural outskirts, girls in my village are often married off early without ever getting a chance to stand on their own feet.
Your contribution funded my vocational course at the NayePankh Skill Center. I have successfully learned dressmaking, stitching, and alterations, and they gifted me a sewing machine to start my home boutique.
I have already received orders to stitch three suits for the upcoming festival, earning my first independent income! Thank you for giving women in our area the chance to lead dignified, self-reliant lives.
        
Best regards,
${name}`;
    } else {
        return `Dear Donor,
        
We live in a temporary shelter settlement near the bypass road. Heavy rains and dust storms make hygiene very difficult here, especially for the young girls and mothers who have no access to clean resources.
Thanks to your kind donation of ₹${amount}, NayePankh Foundation distributed hygiene and health kits directly to ${count} women in our colony. Having sanitary pads, clean soaps, and sanitizers helps protect us from infections. 
It makes us feel cared for and respected. We thank you from the bottom of our hearts for protecting our health.
        
Warmly,
The Women of bypass settlement`;
    }
}

// 2. GENERATE VOLUNTEER PLAN
async function generateVolunteerPlan() {
    const commitment = document.getElementById("commitment-select").value;
    const focus = document.getElementById("volunteer-focus").value.trim();
    
    // Gather skills
    const skillsCheckboxes = document.getElementsByName("volunteer-skills");
    let selectedSkills = [];
    skillsCheckboxes.forEach(cb => {
        if (cb.checked) selectedSkills.push(cb.value);
    });

    if (selectedSkills.length === 0) {
        showToast("Please select at least one skill set.", "error");
        return;
    }

    const placeholder = document.getElementById("planner-placeholder");
    const results = document.getElementById("planner-results");
    
    placeholder.innerHTML = `
        <div class="typing-bubble">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        </div>
        <h4>PankhAI is mapping schedule...</h4>
    `;
    placeholder.classList.remove("hidden");
    results.classList.add("hidden");

    const systemPrompt = `You are the Volunteer Coordinator AI for NayePankh Foundation.
A volunteer wants to join. They have selected the skills: ${selectedSkills.join(", ")}.
Their commitment level is: ${commitment} per week.
Their primary learning focus or target goal is: "${focus}".
Design a 3-week volunteer schedule. For each week, provide a heading (e.g. "Week 1: Onboarding & Outreach") and a list of 2-3 specific, actionable tasks they can perform for NayePankh (e.g., social media campaign, drafting pitching drafts, organizing rural distribution, teaching). Format each week cleanly with task lists. Output in a structured way.`;

    const userPrompt = `Skills: ${selectedSkills.join(", ")}, Commitment: ${commitment}, Focus: ${focus}`;
    
    let generatedText = await callAI(systemPrompt, userPrompt);
    
    const timelineOutput = document.getElementById("planner-timeline-output");
    timelineOutput.innerHTML = '';
    
    if (generatedText) {
        const hasWeeks = /Week 1/i.test(generatedText);
        
        if (hasWeeks) {
            const chunks = generatedText.split(/Week \d+:?/i);
            
            // The first chunk is the introduction before Week 1
            let intro = chunks[0].trim();
            intro = intro.replace(/\s*[#\-*]+\s*$/, '').trim();
            if (intro) {
                const introEl = document.createElement("p");
                introEl.className = "planner-intro";
                introEl.style.marginBottom = "1.5rem";
                introEl.style.fontSize = "0.9rem";
                introEl.style.color = "var(--text-secondary)";
                introEl.innerHTML = intro.replace(/\n/g, '<br>');
                timelineOutput.appendChild(introEl);
            }
            
            let weekCounter = 1;
            for (let i = 1; i < chunks.length; i++) {
                const trimmed = chunks[i].trim();
                if (!trimmed) continue;
                
                const lines = trimmed.split('\n');
                const title = lines[0].replace(/^[#\-*\s:]+/, '').trim() || `Phase ${weekCounter}`;
                let details = lines.slice(1).join('<br>')
                    .replace(/^[#\-*\s:]+/, '')
                    .replace(/\s*(?:<br>)?\s*[#\-*]+\s*$/, '')
                    .replace(/(?:<br>\s*)+$/, '')
                    .trim();
                
                const item = document.createElement("div");
                item.className = "timeline-item";
                item.innerHTML = `
                    <h5>Week ${weekCounter}: ${title}</h5>
                    <p>${details}</p>
                `;
                timelineOutput.appendChild(item);
                weekCounter++;
            }
        } else {
            // Fallback if no Week markers are found
            const item = document.createElement("div");
            item.className = "timeline-item";
            item.innerHTML = `
                <h5>Volunteering Plan</h5>
                <p>${generatedText.replace(/\n/g, '<br>')}</p>
            `;
            timelineOutput.appendChild(item);
        }
    } else {
        // Fallback local calendar builder
        const mockTimeline = generateMockVolunteerTimeline(selectedSkills, commitment, focus);
        mockTimeline.forEach(itemConfig => {
            const item = document.createElement("div");
            item.className = "timeline-item";
            item.innerHTML = `
                <h5>${itemConfig.title}</h5>
                <p>${itemConfig.desc}</p>
            `;
            timelineOutput.appendChild(item);
        });
    }

    placeholder.classList.add("hidden");
    results.classList.remove("hidden");
    
    placeholder.innerHTML = `
        <div class="placeholder-icon">📅</div>
        <h4>Draft Your Curriculum</h4>
        <p>Select your skills and commitment level to generate an AI-tailored volunteer schedule aligning with NayePankh's activities.</p>
    `;
    
    showToast("Volunteer calendar generated!", "success");
}

function generateMockVolunteerTimeline(skills, commitment, focus) {
    const primarySkill = skills[0] || 'Advocacy';
    
    let week1Tasks, week2Tasks, week3Tasks;
    
    if (commitment.includes("2-4")) {
        week1Tasks = [
            `<strong>Orientation:</strong> Review NayePankh virtual onboarding guide (1 hour).`,
            `<strong>Advocacy Asset:</strong> Share a quick post on your social handles focusing on "${focus}" (30 mins).`,
            `<strong>Milestone:</strong> Register on the NayePankh volunteer group database.`
        ];
        week2Tasks = [
            `<strong>Task Implementation:</strong> Spend 2 hours on basic "${primarySkill}" tasks.`,
            `<strong>Outreach:</strong> Share campaign donation links with 5 close contacts (1 hour).`
        ];
        week3Tasks = [
            `<strong>Community Connect:</strong> Send campaign links to 5 new contacts (1 hour).`,
            `<strong>Feedback:</strong> Fill out the 10-minute remote volunteer survey form.`,
            `<strong>Certificate:</strong> Claim your micro-volunteering digital certificate.`
        ];
    } else if (commitment.includes("15-20")) {
        week1Tasks = [
            `<strong>Deep Dive Training:</strong> Join the Slack channels, attend the 2-hour live orientation call, and read the comprehensive internship playbook.`,
            `<strong>Strategy Deck:</strong> Draft a detailed campaign roadmap and advocacy strategy for "${focus}" (4 hours).`,
            `<strong>Milestone:</strong> Meet your assigned team members and coordinate a shared workspace.`
        ];
        week2Tasks = [
            `<strong>Task Deployment:</strong> Dedicate 8-10 hours leading "${primarySkill}" assets. Design a multi-part content series or build a campaign repository.`,
            `<strong>Outreach Campaign:</strong> Pitch NayePankh's student education campaign to 25+ prospects and coordinate follow-up emails (5 hours).`,
            `<strong>Leadership Support:</strong> Moderate the intern Q&A group and assist 3 newer volunteers with setup.`
        ];
        week3Tasks = [
            `<strong>Data Analysis:</strong> Compile conversion metrics, track donor engagement sheets, and write an internship impact report (6 hours).`,
            `<strong>Final Presentation:</strong> Attend the weekly review meeting and present your campaign conclusions (2 hours).`,
            `<strong>Intern Certificate:</strong> Complete final verification checklist to claim your NayePankh Internship Certificate & Letter of Recommendation.`
        ];
    } else {
        week1Tasks = [
            `<strong>Orientation & Setup:</strong> Review the fundraising guides, join the Slack channels, and complete the volunteer setup (2 hours).`,
            `<strong>Advocacy Asset:</strong> Draft a baseline post focusing on "${focus}" to share within your circle (1 hour).`,
            `<strong>Milestone:</strong> Attend the 1-hour virtual team orientation walkthrough.`
        ];
        week2Tasks = [
            `<strong>Task Implementation:</strong> Spend 4-5 hours executing "${primarySkill}" campaigns (e.g. content creation, graphic design, local drive planning).`,
            `<strong>Campaign Pitching:</strong> Share donation links for the education drive with 10 prospective donors and follow up.`,
            `<strong>Team Support:</strong> Participate in the weekly check-in call and share progress.`
        ];
        week3Tasks = [
            `<strong>Community Connect:</strong> Review donor lists or social analytics to evaluate campaign conversion (2 hours).`,
            `<strong>Final Reporting:</strong> Submit your weekly activity sheet to the NayePankh coordinator (1 hour).`,
            `<strong>Certificate:</strong> Conclude requirements to earn the NayePankh Volunteer & Intern Certificate.`
        ];
    }
    
    const formatTasks = (tasks) => tasks.map(t => `• ${t}`).join('<br>\n');
    
    return [
        {
            title: "Week 1: Foundation Setup & Orientation",
            desc: formatTasks(week1Tasks)
        },
        {
            title: `Week 2: ${primarySkill} Deployment`,
            desc: formatTasks(week2Tasks)
        },
        {
            title: "Week 3: Campaign Analysis & Outreach Expansion",
            desc: formatTasks(week3Tasks)
        }
    ];
}

// 3. GENERATE CAMPAIGN STORY
async function generateCampaignStory() {
    const segment = document.getElementById("story-topic").value;
    const details = document.getElementById("story-details").value.trim();
    
    if (!details) {
        showToast("Please provide some basic ideas or words.", "error");
        return;
    }

    const placeholder = document.getElementById("matcher-placeholder");
    const results = document.getElementById("matcher-results");
    
    placeholder.innerHTML = `
        <div class="typing-bubble">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        </div>
        <h4>PankhAI is weaving story...</h4>
    `;
    placeholder.classList.remove("hidden");
    results.classList.add("hidden");

    let causeTitle = document.getElementById("story-topic").options[document.getElementById("story-topic").selectedIndex].text;
    
    const systemPrompt = `You are a creative writer representing NayePankh Foundation. 
Based on the campaign theme: "${causeTitle}" and the user's ideas: "${details}", write an inspiring, realistic narrative of 180-220 words.
Showcase a specific character (like a child named Dev or a mother named Sunita) who receives aid from NayePankh Foundation. Make it highlight how grassroots empowerment changes their life.
Format the output with a bold Title on the first line, followed by a double line break, and then the story paragraphs.`;

    const userPrompt = `Theme: ${causeTitle}, Ideas: ${details}`;
    let generatedText = await callAI(systemPrompt, userPrompt);
    
    if (generatedText) {
        // Split title and body if possible
        const lines = generatedText.split('\n');
        let title = "Empowering Hope";
        let body = generatedText;
        
        if (lines.length > 1 && lines[0].trim().length < 80) {
            title = lines[0].replace(/[#*]/g, '').trim();
            body = lines.slice(1).join('\n').trim();
        }
        
        document.getElementById("story-title-display").innerText = title;
        document.getElementById("story-text-display").innerText = body;
    } else {
        // Mock fallback
        const mockStory = generateMockStory(segment, details);
        document.getElementById("story-title-display").innerText = mockStory.title;
        document.getElementById("story-text-display").innerText = mockStory.body;
    }

    placeholder.classList.add("hidden");
    results.classList.remove("hidden");
    
    placeholder.innerHTML = `
        <div class="placeholder-icon">📖</div>
        <h4>Awaiting Inspiration</h4>
        <p>Provide details and pick a segment to co-create an AI-narrated story representing the NayePankh Foundation's impact.</p>
    `;
    
    showToast("Uplifting narrative compiled!", "success");
}

function generateMockStory(segment, details) {
    if (segment === 'slum-education') {
        return {
            title: "Dev's Digital Horizon",
            body: `In the heart of a bustling Kanpur slum settlement, ten-year-old Dev used to watch municipal buses pass by, dreaming of one day reading the route boards. His parents worked in brick kilns and education was an unaffordable luxury. 

When NayePankh Foundation set up its evening classrooms, they integrated digital literacy lessons, reflecting your focus on "${details}". Armed with basic tablets, Dev learned his letters and soon grasped digital math games. Today, Dev guides his mother on how to write her name and reads his textbooks proudly. Dev's horizon is no longer restricted to his colony, all because of NayePankh's digital initiatives.`
        };
    } else if (segment === 'women-livelihood') {
        return {
            title: "Sunita's Independence Hub",
            body: `Sunita, a widowed mother of two, struggled to survive on irregular domestic laundry chores. Her goal was to secure clean education for her daughters, but finances were tight. 

NayePankh Foundation welcomed her into their local Skill Development center. Incorporating details like "${details}", Sunita learned intricate sewing patterns, bag-making, and basic financial management. Armed with a sponsored sewing machine, Sunita started her own home alterations venture. She now earns a steady livelihood, funding her girls' tuition and proving that when you empower a woman, you secure a community's future.`
        };
    } else if (segment === 'winter-relief') {
        return {
            title: "Warmth on the Coldest Nights",
            body: `Winter cold waves in northern India hit homeless families on the pavements hardest. Old Ram Singh wrapped himself in thin jute bags to survive nights outside. 

NayePankh Foundation launch blanket drives annually. Inspired by your goal to address "${details}", volunteers mapped pavement locations and distributed heavy, high-quality blankets directly. Wrapping himself in the thick fabric, Ram Singh smiled through teary eyes, feeling the warmth of compassion. This campaign reminds us that simple gestures shield human dignity.`
        };
    } else {
        return {
            title: "Nourishment for Growth",
            body: `In underfunded rural segments, lack of school meals frequently triggers high dropout rates. Seven-year-old Anjali often missed morning classes due to hunger.

NayePankh Foundation organized regular food drives, ensuring freshly cooked nutritious dal-rice meals reached Anjali's school block daily. With full stomachs, children like Anjali returned to classrooms, concentration improved, and enrollment rates jumped. Your concept of "${details}" is fully realized here, where nutrition serves as the foundation for childhood education.`
        };
    }
}

// ============================================================================
// CHATBOT WIDGET CONTROLLER (PankhAI)
// ============================================================================
function toggleChat() {
    const chatWindow = document.getElementById("chat-window");
    const chatTrigger = document.getElementById("chat-trigger");
    const unread = document.getElementById("chat-unread");
    
    state.isChatOpen = !state.isChatOpen;
    
    if (state.isChatOpen) {
        chatWindow.classList.remove("hidden");
        chatTrigger.querySelector(".chat-icon").classList.add("hidden");
        chatTrigger.querySelector(".close-icon").classList.remove("hidden");
        unread.classList.add("hidden");
        
        // Defer scroll calculation to yield control back to the browser immediately
        requestAnimationFrame(() => {
            setTimeout(() => {
                const container = document.getElementById("chat-messages-container");
                if (container) {
                    container.scrollTop = container.scrollHeight;
                }
            }, 0);
        });
    } else {
        chatWindow.classList.add("hidden");
        chatTrigger.querySelector(".chat-icon").classList.remove("hidden");
        chatTrigger.querySelector(".close-icon").classList.add("hidden");
    }
}

function clearChat() {
    const container = document.getElementById("chat-messages-container");
    container.innerHTML = '';
    
    state.chatHistory = [];
    
    // Welcome bot greeting
    appendBotMessage(`Hello! I am **PankhAI**, NayePankh's smart assistant. 
    
I can answer questions about:
• 🎓 **Internships & Volunteering** (including Remote roles)
• 💖 **Donation Drives & 80G Tax Exemption**
• 🎒 **Grassroot education programs**
    
What details would you like to explore today?`);

    renderChatSuggestions();
}

function renderChatSuggestions() {
    const suggestionsContainer = document.getElementById("chat-suggestions-container");
    suggestionsContainer.innerHTML = '';
    
    const config = PERSONAS_CONFIG[state.selectedPersona];
    config.suggestions.forEach(s => {
        const pill = document.createElement("button");
        pill.className = "chat-pill";
        pill.innerText = s;
        pill.onclick = () => {
            document.getElementById("chat-input").value = s;
            sendChatMessage();
        };
        suggestionsContainer.appendChild(pill);
    });
}

function appendBotMessage(text) {
    const container = document.getElementById("chat-messages-container");
    
    const msg = document.createElement("div");
    msg.className = "chat-msg bot animate-fade-in";
    
    // Parse brief bold markdown in greeting
    const formatted = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/• (.*?)/g, '• $1')
        .replace(/\n/g, '<br>');
        
    msg.innerHTML = formatted;
    
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
    
    // Save to local history state
    state.chatHistory.push({ role: 'bot', text });
}

function appendUserMessage(text) {
    const container = document.getElementById("chat-messages-container");
    
    const msg = document.createElement("div");
    msg.className = "chat-msg user animate-fade-in";
    msg.innerText = text;
    
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
    
    state.chatHistory.push({ role: 'user', text });
}

function handleChatKeyPress(event) {
    if (event.key === "Enter") {
        sendChatMessage();
    }
}

async function sendChatMessage() {
    const input = document.getElementById("chat-input");
    const query = input.value.trim();
    
    if (!query || state.isGenerating) return;
    
    // Clear input
    input.value = '';
    
    appendUserMessage(query);
    
    // Show bot typing indicator
    showBotTypingIndicator();
    
    // Construct request prompts
    const systemPrompt = `You are PankhAI, a friendly AI companion for NayePankh Foundation NGO.
NayePankh is a registered NGO under Uttar Pradesh Govt, India, with 12A & 80G tax benefits.
Main activities: Educating slum/street children, nutrition feeding camps, health kit distributions, and virtual fundraising internships.
The user is talking as a [${state.selectedPersona}] perspective.
Answer the query concisely (under 120 words), being encouraging and professional. Do not provide dummy details. If asked about certificates, they are issued to successful interns. If asked about contacts, suggest using official site channels.`;

    const response = await callAI(systemPrompt, query);
    
    // Hide typing indicator
    hideBotTypingIndicator();
    
    if (response) {
        appendBotMessage(response);
    } else {
        // Use local chatbot answers rules
        const answer = searchMockChatbotKnowledge(query);
        appendBotMessage(answer);
    }
}

function showBotTypingIndicator() {
    const container = document.getElementById("chat-messages-container");
    
    const loader = document.createElement("div");
    loader.className = "typing-bubble chat-msg bot";
    loader.id = "chat-bot-typing";
    loader.innerHTML = `
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
    `;
    
    container.appendChild(loader);
    container.scrollTop = container.scrollHeight;
    state.isGenerating = true;
}

function hideBotTypingIndicator() {
    const loader = document.getElementById("chat-bot-typing");
    if (loader) {
        loader.remove();
    }
    state.isGenerating = false;
}

// Mock knowledge base for simulation fallback
function searchMockChatbotKnowledge(query) {
    const q = query.toLowerCase();
    
    if (q.includes("tax") || q.includes("80g") || q.includes("12a") || q.includes("exemp")) {
        return `Yes, NayePankh Foundation is registered under the Uttar Pradesh government with **12A and 80G tax exemption status**. All donations qualify for tax deductions. We send receipts via email upon verification.`;
    }
    if (q.includes("intern") || q.includes("stipend") || q.includes("apply") || q.includes("recruit")) {
        return `We run a popular virtual **Fundraising & Marketing Internship**. Interns gain experience in client communication, pitch creation, and organizing local drives. 
        
• **Format:** 100% remote (work-from-home).
• **Perks:** Certificate, Letter of Recommendation, and performance incentives.
Would you like to try our **Volunteer Planner** tab to draft an internship study plan?`;
    }
    if (q.includes("volunteer") || q.includes("join") || q.includes("help")) {
        return `We welcome volunteers in multiple segments: Teaching kids, graphic design, social media content, and organizing physical donation camps. You can choose virtual or on-ground assignments depending on your availability. Use our **Volunteer Planner** tool on this page to create your weekly calendar!`;
    }
    if (q.includes("donate") || q.includes("money") || q.includes("fund") || q.includes("pay")) {
        return `You can donate securely to fund our campaigns. Every contribution matters:
• ₹500: Edu kit for 1 child
• ₹1,500: Sewing vocational kits
• ₹5,000: Supports education & nutrition classes.
Check the **Impact Calculator** tool on this page to analyze quantitative outputs for custom amounts!`;
    }
    if (q.includes("education") || q.includes("school") || q.includes("teach") || q.includes("child")) {
        return `Our primary educational drive runs evening classes for children in street and slum settlements who cannot attend formal schools. We focus on academic foundations, basic digital skills, and character building.`;
    }
    if (q.includes("food") || q.includes("meal") || q.includes("feed") || q.includes("hungry")) {
        return `We organize regular nutritional food distribution drives in rural outskirts and urban slums, providing freshly cooked, hot meals of lentils, vegetables, and rice to workers and street children.`;
    }
    if (q.includes("who") || q.includes("what") || q.includes("about") || q.includes("nayepankh")) {
        return `**NayePankh Foundation** is an Indian NGO working at the grassroots level to uplift street children, rural women, and underprivileged groups. We prioritize transparency, student-led action, and leveraging technology to scale charity drives.`;
    }
    
    return `That's an interesting question! NayePankh Foundation focuses on children's education, feeding drives, and women's skills. 
    
You can use the **AI Tools** below to calculate impact metrics, map volunteer hours, or explore matching campaigns. Let me know if you have specific questions about our remote internships or tax certifications!`;
}

// ============================================================================
// HELPER UTILITIES
// ============================================================================
function showToast(message, type = "info") {
    const box = document.getElementById("notification-box");
    
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    toast.innerHTML = `
        <span class="toast-content">${message}</span>
        <button class="close-icon" onclick="this.parentElement.remove()">
            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
    `;
    
    box.appendChild(toast);
    
    // Auto remove
    setTimeout(() => {
        toast.remove();
    }, 4000);
}

function copyImpactResult(type) {
    let textToCopy = '';
    
    if (type === 'calculator') {
        const letter = document.getElementById("calc-letter-text").innerText;
        textToCopy = `NayePankh Impact Certificate & Letter:\n\n${letter}`;
    } else if (type === 'planner') {
        const timeline = document.getElementById("planner-timeline-output").innerText;
        textToCopy = `NayePankh Volunteering Plan:\n\n${timeline}`;
    } else {
        const title = document.getElementById("story-title-display").innerText;
        const text = document.getElementById("story-text-display").innerText;
        textToCopy = `NayePankh Campaign Narrative: "${title}"\n\n${text}`;
    }
    
    navigator.clipboard.writeText(textToCopy)
        .then(() => showToast("Copied content to clipboard!", "success"))
        .catch(() => showToast("Failed to copy.", "error"));
}

function scrollToElement(selector) {
    const el = document.querySelector(selector);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
    }
}

// ============================================================================
// CERTIFICATE MODAL HANDLERS
// ============================================================================
function openCertificateModal(mode) {
    const modal = document.getElementById("certificate-modal");
    const certDescText = document.getElementById("cert-description-text");
    const nameInput = document.getElementById("cert-name-input");
    const dateText = document.getElementById("cert-date-text");
    
    // Set current date
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    dateText.innerText = new Date().toLocaleDateString('en-US', options);
    
    if (mode === 'donor') {
        const cause = document.getElementById("cause-select").value;
        const causeTitle = CAUSES_DATA[cause].title;
        const amount = parseInt(document.getElementById("donation-amount").value) || 5000;
        
        certDescText.innerText = `For their exceptional contribution towards the NayePankh Foundation, directly donating ₹${amount.toLocaleString()} INR to sponsor the "${causeTitle}" campaign and creating a positive, lasting social footprint.`;
        nameInput.value = "Distinguished Patron";
    } else {
        const focus = document.getElementById("volunteer-focus").value || "NayePankh Campaigns";
        certDescText.innerText = `For their outstanding service and dedication as a volunteer, committing hours to the "${focus}" program, and supporting the operations of the NayePankh Foundation.`;
        nameInput.value = "Outstanding Volunteer";
    }
    
    // Update display name hidden element
    updateCertDisplayName(nameInput.value);
    
    modal.classList.add("active");
}

function closeCertificateModal() {
    document.getElementById("certificate-modal").classList.remove("active");
}

function updateCertDisplayName(val) {
    document.getElementById("cert-name-display").innerText = val || "Honored Partner";
}

function printCertificate() {
    window.print();
}
