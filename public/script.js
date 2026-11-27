
let currentKey = "";

const loginPage = document.getElementById("loginPage");
const mainPage = document.getElementById("mainPage");

async function callAPI(data) {
  const response = await fetch("/api", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Une erreur est survenue.");
  }

  return result;
}

// Connexion
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const key = document.getElementById("accessKey").value;
  const message = document.getElementById("loginMessage");

  message.textContent = "Verification...";

  try {
    await callAPI({ action: "login", key: key });

    currentKey = key;
    loginPage.classList.add("hidden");
    mainPage.classList.remove("hidden");
    message.textContent = "";

  } catch (error) {
    message.textContent = error.message;
  }
});

// Calcul Joback
document.getElementById("jobackForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const smiles = document.getElementById("smiles").value.trim();
  const error = document.getElementById("errorMessage");
  const results = document.getElementById("results");
  const loading = document.getElementById("loading");
  const button = document.getElementById("calculateButton");

  error.textContent = "";
  results.classList.add("hidden");
  loading.classList.remove("hidden");
  button.disabled = true;

  try {
    const data = await callAPI({
      action: "calculate",
      key: currentKey,
      smiles: smiles
    });

    document.getElementById("resultSmiles").textContent = data.smiles;
    document.getElementById("resultK").textContent = data.Tb_K + " K";
    document.getElementById("resultC").textContent = data.Tb_C + " °C";

    results.classList.remove("hidden");

  } catch (err) {
    error.textContent = err.message;
  } finally {
    loading.classList.add("hidden");
    button.disabled = false;
  }
});

// Déconnexion
document.getElementById("logoutButton").addEventListener("click", () => {
  currentKey = "";
  document.getElementById("accessKey").value = "";
  document.getElementById("smiles").value = "";
  document.getElementById("results").classList.add("hidden");
  mainPage.classList.add("hidden");
  loginPage.classList.remove("hidden");
});
