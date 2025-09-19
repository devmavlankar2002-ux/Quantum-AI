// Simplifies all bot responses, errors, and prompts for a cleaner UI
function simplifyResponse(text) {
    if (text.includes("Network error")) {
        return "Sorry, I couldn't connect. Please try again.";
    }
    if (text.includes("Could not parse")) {
        return "Sorry, I didn't understand that. Can you rephrase?";
    }
    if (text.length > 300) {
        return text.slice(0, 300) + "...";
    }
    return text;
}
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const preBtn = document.getElementById("preBtn");
const sidebar = document.getElementById("sidebar");
const closeSidebar = document.getElementById("closeSidebar");
const historyList = document.getElementById("historyList");
const deleteHistory = document.getElementById("deleteHistory");
let chatHistory = JSON.parse(localStorage.getItem("chatHistory") || "[]");

window.addEventListener("DOMContentLoaded", () => {
    chatInput.focus();
});

closeSidebar.onclick = () => {
    sidebar.classList.remove("open");
    preBtn.style.display = "block";
    chatInput.focus();
};

function renderHistory() {
    historyList.innerHTML = "";
    chatHistory.forEach((item, idx) => {
        const div = document.createElement("div");
        div.className = "history-item";
        div.textContent = item;
        div.onclick = () => {
            chatInput.value = item;
            sidebar.classList.remove("open");
        };
        historyList.appendChild(div);
    });
}

function updateWelcomeMsg() {
    const welcomeMsg = document.getElementById("welcomeMsg");
    if (chatMessages.children.length === 0) {
        welcomeMsg.style.display = "block";
    } else {
        welcomeMsg.style.display = "none";
    }
}

chatForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const msg = chatInput.value.trim();
    if (!msg) return;
    addMessage("user", msg);
    chatHistory.push(msg);
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
    renderHistory();
    chatInput.value = "";
    updateWelcomeMsg();


    const botReply = await getAIResponse(msg);
    addMessage("ai", simplifyResponse(botReply));
    updateWelcomeMsg();
});

function addMessage(sender, text) {
    const div = document.createElement("div");
    div.className = "chat-msg " + sender;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

preBtn.onclick = () => {
    preBtn.style.display = "none";
    sidebar.classList.add("open");
    renderHistory();
};

closeSidebar.onclick = () => {
    sidebar.classList.remove("open");
    preBtn.style.display = "block";
    chatInput.focus();
};

window.addEventListener("click", (e) => {
    if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(e.target) &&
        e.target !== preBtn
    ) {
        sidebar.classList.remove("open");
        preBtn.style.display = "block";
    }
});

if (deleteHistory) {
    deleteHistory.onclick = () => {
        if (confirm("Are you sure you want to delete all chat history?")) {
            chatHistory = [];
            localStorage.setItem("chatHistory", "[]");
            renderHistory();
        }
    };
}


async function getAIResponse(userMessage) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
    const apiKey = "AIzaSyCcYasdERjAAxUgS17V7mDsUEn1ePOetPM";
    const headers = {
        "Content-Type": "application/json",
        "X-goog-api-key": apiKey
    };
    const data = {
        contents: [
            { parts: [ { text: userMessage } ] }
        ]
    };
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: headers,
            body: JSON.stringify(data)
        });
        if (response.ok) {
            const result = await response.json();
            // Try to extract the answer as in i.py
            try {
                return result.candidates[0].content.parts[0].text;
            } catch (e) {
                return "Could not parse AI response.";
            }
        } else {
            return `Error: ${response.status}`;
        }
    } catch (err) {
        return "Network error or invalid response.";
    }
}
