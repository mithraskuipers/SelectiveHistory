const domainInput = document.getElementById("domainInput");
const addBtn = document.getElementById("addBtn");
const domainList = document.getElementById("domainList");
const importBtn = document.getElementById("importBtn");
const importFile = document.getElementById("importFile");
const importInfoBtn = document.getElementById("importInfoBtn");

function isValidDomain(domain) {
  return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain);
}

chrome.storage.sync.get(["domains"], data => {
  const domains = data.domains || [];
  renderList(domains);
});

addBtn.addEventListener("click", () => {
  const domain = domainInput.value.trim().toLowerCase();
  if (!domain) return;
  if (!isValidDomain(domain)) { alert("Invalid domain."); return; }

  chrome.storage.sync.get(["domains"], data => {
    const domains = data.domains || [];
    if (!domains.includes(domain)) {
      domains.push(domain);
      chrome.storage.sync.set({ domains });
      renderList(domains);
    }
  });
  domainInput.value = "";
});

// IMPORT BUTTON
importBtn.addEventListener("click", () => {
  importFile.click();
});

// FILE SELECTED
importFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event) {
    const text = event.target.result;
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l && isValidDomain(l));

    chrome.storage.sync.get(["domains"], data => {
      const domains = data.domains || [];
      const newDomains = lines.filter(d => !domains.includes(d));
      const updatedDomains = [...domains, ...newDomains];

      chrome.storage.sync.set({ domains: updatedDomains });
      renderList(updatedDomains);
    });
  };
  reader.readAsText(file);
  importFile.value = ""; // Reset input to allow re-import
});

// INFO BUTTON CLICK
importInfoBtn.addEventListener("click", () => {
  alert(
    "Import format:\n- Plain text file (.txt)\n- One domain per line\n\nExample:\nexample.com\ntestsite.org\nmy-domain.net"
  );
});

function renderList(domains) {
  domainList.innerHTML = "";
  domains.forEach((domain, index) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = domain;

    const removeBtn = document.createElement("button");
    removeBtn.className = "removeBtn";
    removeBtn.textContent = "X";

    removeBtn.addEventListener("click", () => {
      domains.splice(index, 1);
      chrome.storage.sync.set({ domains });
      renderList(domains);
    });

    li.appendChild(text);
    li.appendChild(removeBtn);
    domainList.appendChild(li);
  });
}
