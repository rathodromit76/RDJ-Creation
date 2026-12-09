// --- Session Guard: Protect Dashboard After Log Out ---
if (window.location.pathname.includes("dashboard.html")) {
  if (sessionStorage.getItem("rdjLoggedIn") !== "true") {
    window.location.replace("login.html");
  }
}

// --- 1. Clothing Store Category Filter ---
function filterProducts(category, btn) {
  document.querySelectorAll(".cat-pill").forEach((pill) => pill.classList.remove("active"));
  btn.classList.add("active");

  document.querySelectorAll(".product-card").forEach((card) => {
    const categories = card.getAttribute("data-category");
    if (category === "all" || categories.includes(category)) {
      card.style.display = "flex";
    } else {
      card.style.display = "none";
    }
  });
}

// --- 2. Inline Card Quantity & Direct Order ---
function changeQty(btn, delta) {
  const qtySpan = btn.parentElement.querySelector(".qty-val");
  let current = parseInt(qtySpan.textContent, 10);
  current += delta;
  if (current < 1) current = 1;
  if (current > 50) current = 50;
  qtySpan.textContent = current;
}

function placeCardOrder(btn, itemName, price) {
  const card = btn.closest(".product-info");
  const size = card.querySelector(".card-size").value;
  const qty = card.querySelector(".qty-val").textContent;
  const savedUser = JSON.parse(localStorage.getItem("rdjCustomer"));

  let summary = `<strong>${qty} × ${itemName}</strong> (Size: <strong>${size}</strong> • ${price})`;
  if (savedUser) {
    summary += `<br>Customer: <strong>${savedUser.name}</strong> (${savedUser.mobile})`;
  } else {
    summary += `<br><small>Tip: <a href="register.html" style="color:#b45309;font-weight:700;">Register</a> or <a href="login.html" style="color:#b45309;font-weight:700;">Log In</a> to save your delivery address.</small>`;
  }

  document.getElementById("orderSuccessDetails").innerHTML = summary;
  document.getElementById("orderSuccessModal").style.display = "flex";
}

function closeSuccessModal() {
  document.getElementById("orderSuccessModal").style.display = "none";
}

// --- 3. Registration with OTP & Clothing Address Details ---
const sendOtpBtn = document.getElementById("sendOtpBtn");
const otpSentBanner = document.getElementById("otpSentBanner");
const registerForm = document.getElementById("registerForm");
let generatedOtp = null;

if (sendOtpBtn) {
  sendOtpBtn.addEventListener("click", function () {
    const mobile = document.getElementById("mobile").value.trim();
    const otpError = document.getElementById("otpError");
    otpError.textContent = "";

    if (!/^[0-9]{10}$/.test(mobile)) {
      otpError.textContent = "Please enter a valid 10-digit mobile number first.";
      return;
    }

    generatedOtp = Math.floor(1000 + Math.random() * 9000);
    otpSentBanner.style.display = "block";
    otpSentBanner.textContent = `OTP sent to ${mobile}: Your verification code is ${generatedOtp}`;
    sendOtpBtn.textContent = "Resend OTP";
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const otpError = document.getElementById("otpError");
    otpError.textContent = "";

    const enteredOtp = parseInt(document.getElementById("otpInput").value, 10);

    if (!generatedOtp) {
      otpError.textContent = "Please click 'Send OTP' first to verify your mobile number.";
      return;
    }

    if (enteredOtp !== generatedOtp) {
      otpError.textContent = "Wrong OTP entered! Please check the 4-digit code and try again.";
      return;
    }

    const customerData = {
      name: document.getElementById("fullname").value.trim(),
      mobile: document.getElementById("mobile").value.trim(),
      address: document.getElementById("address").value.trim(),
      city: document.getElementById("city").value.trim(),
      pincode: document.getElementById("pincode").value.trim(),
      size: document.getElementById("sizePref").value
    };

    localStorage.setItem("rdjCustomer", JSON.stringify(customerData));
    sessionStorage.setItem("rdjLoggedIn", "true");

    document.getElementById("welcomeText").textContent =
      `Welcome, ${customerData.name}! Your RDJ-Creation account is ready.`;
    document.getElementById("popupModal").style.display = "flex";
  });

  document.getElementById("continueBtn").addEventListener("click", function () {
    window.location.href = "dashboard.html";
  });
}

// --- 4. Password-Free Login (Name + Mobile Number Only) ---
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const loginError = document.getElementById("loginError");
    loginError.textContent = "";

    const enteredName = document.getElementById("loginName").value.trim();
    const enteredMobile = document.getElementById("loginMobile").value.trim();
    const savedCustomer = JSON.parse(localStorage.getItem("rdjCustomer"));

    if (!savedCustomer) {
      loginError.textContent = "No account found with these details! Please register first.";
      return;
    }

    if (
      enteredName.toLowerCase() === savedCustomer.name.toLowerCase() &&
      enteredMobile === savedCustomer.mobile
    ) {
      sessionStorage.setItem("rdjLoggedIn", "true");
      window.location.href = "dashboard.html";
    } else {
      loginError.textContent = "Name or Mobile Number did not match! Please try again.";
    }
  });
}

// --- 5. Mobile Dashboard Controls ---
function toggleMobileDrawer() {
  document.getElementById("mobileDrawer").classList.toggle("open");
}

function toggleOrderSubmenu() {
  const sub = document.getElementById("orderSubmenu");
  sub.style.display = sub.style.display === "block" ? "none" : "block";
}

function showDashSection(sectionId) {
  document.getElementById("welcomeBox").style.display = "none";
  document.getElementById("underProcessBox").style.display = "none";
  document.getElementById("addFriendsBox").style.display = "none";

  document.getElementById(sectionId).style.display = "block";
  document.getElementById("mobileDrawer").classList.remove("open");
}

function showUnderProcess(label) {
  document.getElementById("sectionBadge").textContent = label;
  showDashSection("underProcessBox");
}

function logoutUser() {
  sessionStorage.removeItem("rdjLoggedIn");
  window.location.replace("thank-you.html");
}

// Load Customer Profile in Dashboard
const dashUserGreeting = document.getElementById("dashUserGreeting");
if (dashUserGreeting) {
  const savedCustomer = JSON.parse(localStorage.getItem("rdjCustomer"));
  if (savedCustomer) {
    dashUserGreeting.textContent = `Welcome, ${savedCustomer.name}!`;
    document.getElementById("profMobile").textContent = savedCustomer.mobile;
    document.getElementById("profSize").textContent = savedCustomer.size;
    document.getElementById("profAddress").textContent =
      `${savedCustomer.address}, ${savedCustomer.city} - ${savedCustomer.pincode}`;
  }
  loadRdjFriends();
}

// --- 6. Refer Multiple Friends ---
function loadRdjFriends() {
  const friends = JSON.parse(localStorage.getItem("rdjFriends")) || [];
  const list = document.getElementById("savedFriendsList");
  const section = document.getElementById("savedFriendsSection");

  if (friends.length > 0 && list && section) {
    list.innerHTML = "";
    friends.forEach((f) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${f.name}</strong> — ${f.mobile}`;
      list.appendChild(li);
    });
    section.style.display = "block";
  }
}

const addMoreFriendBtn = document.getElementById("addMoreFriendBtn");
const friendsForm = document.getElementById("friendsForm");

if (addMoreFriendBtn && friendsForm) {
  addMoreFriendBtn.addEventListener("click", function () {
    const container = document.getElementById("friendsInputsContainer");
    const row = document.createElement("div");
    row.className = "friend-row";
    row.innerHTML = `
      <input type="text" class="friend-name" placeholder="Friend's Full Name" required>
      <input type="tel" class="friend-mobile" placeholder="10-digit Mobile Number" pattern="[0-9]{10}" maxlength="10" required>
      <button type="button" class="btn btn-outline" style="min-height:38px; padding:6px; color:#dc2626; border-color:#dc2626;" onclick="this.parentElement.remove()">Remove</button>
    `;
    container.appendChild(row);
  });

  friendsForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const names = document.querySelectorAll(".friend-name");
    const mobiles = document.querySelectorAll(".friend-mobile");
    const friends = JSON.parse(localStorage.getItem("rdjFriends")) || [];

    names.forEach((n, idx) => {
      friends.push({ name: n.value.trim(), mobile: mobiles[idx].value.trim() });
    });

    localStorage.setItem("rdjFriends", JSON.stringify(friends));
    loadRdjFriends();
    document.getElementById("friendsSuccessMsg").textContent = "Friends saved successfully!";

    document.getElementById("friendsInputsContainer").innerHTML = `
      <div class="friend-row">
        <input type="text" class="friend-name" placeholder="Friend's Full Name" required>
        <input type="tel" class="friend-mobile" placeholder="10-digit Mobile Number" pattern="[0-9]{10}" maxlength="10" required>
      </div>
    `;
  });
}