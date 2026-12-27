
"use strict";

// =====================================
// SOUQNA - Main JavaScript
// =====================================

let selectedCategory = "";
let allListings = [];

// =====================================
// Firebase
// =====================================

function getFirebase() {
  return window.souqnaFirebase || null;
}

// =====================================
// البحث
// =====================================

function getSearchValue() {
  const input = document.getElementById("search");
  return input ? input.value.trim().toLowerCase() : "";
}

function searchItems() {
  selectedCategory = "";
  renderListings();

  const value = getSearchValue();

  document.querySelectorAll(".category, .product").forEach(item => {
    const content = item.textContent.toLowerCase();
    item.hidden = value !== "" && !content.includes(value);
  });
}

// =====================================
// اختيار قسم
// =====================================

function selectCategory(category) {
  const input = document.getElementById("search");

  if (input) input.value = "";

  selectedCategory = category.trim().toLowerCase();

  document.querySelectorAll(".category").forEach(item => {
    item.hidden = false;
  });

  renderListings();

  const section = document.getElementById("listingsGrid");

  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}

// =====================================
// إظهار الكل
// =====================================

function showAll() {
  selectedCategory = "";

  const input = document.getElementById("search");

  if (input) input.value = "";

  document.querySelectorAll(".category, .product").forEach(item => {
    item.hidden = false;
  });

  renderListings();
}

// =====================================
// أعلى الصفحة
// =====================================

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// =====================================
// معلومات سوقنا
// =====================================

function aboutSouqna() {
  alert(
    "سوقنا Souqna\n\n" +
    "منصة تجمع التجارة والفنون والمواهب.\n" +
    "نبدأ من الجزائر ونتطلع إلى العالم."
  );
}

// =====================================
// أدوات مساعدة
// =====================================

function showPublishMessage(message, isError = false) {
  const element = document.getElementById("publishMessage");

  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#c0392b" : "";
}

function getCurrentUser() {
  const firebase = getFirebase();

  return firebase && firebase.auth
    ? firebase.auth.currentUser
    : null;
}

// =====================================
// عرض الإعلانات
// =====================================

async function loadListings() {
  const firebase = getFirebase();

  if (!firebase) {
    console.error("Firebase is not ready.");
    return;
  }

  const grid = document.getElementById("listingsGrid");

  if (!grid) return;

  try {
    const listingsQuery = firebase.query(
      firebase.collection(firebase.db, "listings"),
      firebase.orderBy("createdAt", "desc")
    );

    const snapshot = await firebase.getDocs(listingsQuery);

    allListings = snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    renderListings();

  } catch (error) {
    console.error("Loading listings failed:", error);

    grid.textContent = "تعذر تحميل الإعلانات حالياً.";
  }
}

// =====================================
// إنشاء بطاقة إعلان
// =====================================

function renderListings() {
  const grid = document.getElementById("listingsGrid");

  if (!grid) return;

  grid.innerHTML = "";

  const emptyMessage = document.createElement("p");
  emptyMessage.id = "emptyListings";
  emptyMessage.textContent = "لا توجد إعلانات منشورة حالياً. كن أول من يضيف إعلاناً!";

  const searchValue = getSearchValue();

  const filteredListings = allListings.filter(listing => {
    const category = String(listing.category || "").toLowerCase();
    const title = String(listing.title || "").toLowerCase();
    const description = String(listing.description || "").toLowerCase();
    const city = String(listing.city || "").toLowerCase();

    const matchesCategory =
      !selectedCategory || category === selectedCategory;

    const matchesSearch =
      !searchValue ||
      title.includes(searchValue) ||
      category.includes(searchValue) ||
      description.includes(searchValue) ||
      city.includes(searchValue);

    return matchesCategory && matchesSearch;
  });

  if (filteredListings.length === 0) {
    grid.appendChild(emptyMessage);
    return;
  }

  filteredListings.forEach(listing => {
    const card = document.createElement("div");
    card.className = "product";

    const category = document.createElement("div");
    category.className = "category";
    category.textContent = listing.category || "عام";

    const title = document.createElement("h3");
    title.textContent = listing.title || "إعلان جديد";

    const price = document.createElement("div");
    price.className = "price";
    price.textContent =
      String(listing.price ?? "") + " " +
      String(listing.currency || "DZD");

    const description = document.createElement("p");
    description.textContent = listing.description || "";

    const city = document.createElement("p");
    city.textContent = "المدينة: " + (listing.city || "غير محددة");

    const phone = document.createElement("p");
    phone.textContent = "الهاتف: " + (listing.phone || "غير محدد");

    card.appendChild(category);
    card.appendChild(title);
    card.appendChild(price);
    card.appendChild(description);
    card.appendChild(city);
    card.appendChild(phone);

    const user = getCurrentUser();

    if (user && user.uid === listing.userId) {
      const deleteButton = document.createElement("button");

      deleteButton.type = "button";
      deleteButton.textContent = "حذف الإعلان";

      deleteButton.addEventListener("click", () => {
        deleteListing(listing.id);
      });

      card.appendChild(deleteButton);
    }

    grid.appendChild(card);
  });
}

// =====================================
// نشر إعلان جديد
// =====================================

async function publishListing() {
  const firebase = getFirebase();

  if (!firebase) {
    showPublishMessage(
      "قاعدة البيانات غير جاهزة. أعد تحميل الصفحة.",
      true
    );
    return;
  }

  const user = getCurrentUser();

  if (!user) {
    showPublishMessage(
      "يرجى تسجيل الدخول قبل نشر الإعلان.",
      true
    );
    return;
  }

  const category = document.getElementById("listingCategory");
  const title = document.getElementById("listingTitle");
  const price = document.getElementById("listingPrice");
  const currency = document.getElementById("listingCurrency");
  const description = document.getElementById("listingDescription");
  const phone = document.getElementById("listingPhone");
  const city = document.getElementById("listingCity");
  const imageInput = document.getElementById("listingImages");
  const publishButton = document.getElementById("publishButton");

  if (!category || !title || !price || !currency ||
      !description || !phone || !city) {
    showPublishMessage("بعض خانات الإعلان غير موجودة.", true);
    return;
  }

  const categoryValue = category.value.trim();
  const titleValue = title.value.trim();
  const priceValue = Number(price.value);
  const currencyValue = currency.value;
  const descriptionValue = description.value.trim();
  const phoneValue = phone.value.trim();
  const cityValue = city.value.trim();

  if (
    !categoryValue ||
    !titleValue ||
    !price.value.trim() ||
    !descriptionValue ||
    !phoneValue ||
    !cityValue
  ) {
    showPublishMessage("يرجى ملء جميع خانات الإعلان.", true);
    return;
  }

  if (!Number.isFinite(priceValue) || priceValue < 0) {
    showPublishMessage("يرجى إدخال سعر صحيح.", true);
    return;
  }

  const selectedFiles = imageInput
    ? Array.from(imageInput.files || [])
    : [];

  if (selectedFiles.length > 0) {
    showPublishMessage(
      "نشر الصور غير متاح حالياً. أزل الصور وانشر الإعلان النصي.",
      true
    );
    return;
  }

  publishButton.disabled = true;
  showPublishMessage("جارٍ نشر إعلانك...");

  try {
    await firebase.addDoc(
      firebase.collection(firebase.db, "listings"),
      {
        userId: user.uid,
        title: titleValue,
        category: categoryValue,
        price: priceValue,
        currency: currencyValue,
        description: descriptionValue,
        phone: phoneValue,
        city: cityValue,
        createdAt: firebase.serverTimestamp()
      }
    );

    showPublishMessage("تم نشر إعلانك بنجاح!");

    document.getElementById("publishForm").reset();

    const imagePreview = document.getElementById("imagePreview");

    if (imagePreview) imagePreview.innerHTML = "";

    await loadListings();

    setTimeout(() => {
      const box = document.getElementById("publishBox");

      if (box) box.hidden = true;

      showPublishMessage("");
    }, 1800);

  } catch (error) {
    console.error("Publishing listing failed:", error);

    showPublishMessage(
      "تعذر نشر الإعلان. تحقق من اتصال الإنترنت وقواعد Firestore.",
      true
    );

  } finally {
    publishButton.disabled = false;
  }
}

// =====================================
// حذف إعلان
// =====================================

async function deleteListing(listingId) {
  const firebase = getFirebase();
  const user = getCurrentUser();

  if (!firebase || !user) {
    alert("يرجى تسجيل الدخول أولاً.");
    return;
  }

  const listing = allListings.find(item => item.id === listingId);

  if (!listing) {
    alert("الإعلان غير موجود.");
    return;
  }

  if (
    listing.userId !== user.uid &&
    user.uid !== "OW3OIewWJqVZKFKM0XY7AzjCZSy1"
  ) {
    alert("لا تملك صلاحية حذف هذا الإعلان.");
    return;
  }

  if (!confirm("هل تريد حذف هذا الإعلان؟")) return;

  try {
    await firebase.deleteDoc(
      firebase.doc(firebase.db, "listings", listingId)
    );

    await loadListings();

    alert("تم حذف الإعلان بنجاح.");

  } catch (error) {
    console.error("Deleting listing failed:", error);

    alert("تعذر حذف الإعلان. تحقق من صلاحيات Firestore.");
  }
}

// =====================================
// نموذج الإعلان
// =====================================

function setupPublishForm() {
  const openButton = document.getElementById("openPublishButton");
  const publishBox = document.getElementById("publishBox");
  const cancelButton = document.getElementById("cancelPublishButton");
  const publishButton = document.getElementById("publishButton");

  if (!openButton || !publishBox) return;

  openButton.addEventListener("click", () => {
    publishBox.hidden = false;

    publishBox.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  if (cancelButton) {
    cancelButton.addEventListener("click", () => {
      publishBox.hidden = true;
      showPublishMessage("");
    });
  }

  if (publishButton) {
    publishButton.addEventListener("click", publishListing);
  }
}

// =====================================
// تهيئة الموقع
// =====================================

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search");

  if (searchInput) {
    searchInput.addEventListener("input", searchItems);
  }

  document.querySelectorAll(".category").forEach(item => {
    item.addEventListener("click", () => {
      selectCategory(item.textContent.trim());
    });
  });

  setupPublishForm();

  const firebase = getFirebase();

  if (firebase) {
    firebase.onAuthStateChanged(firebase.auth, () => {
      loadListings();
    });
  }

  console.log("Souqna website is ready!");
});

// =====================================
// إتاحة الوظائف لصفحة HTML
// =====================================

window.searchItems = searchItems;
window.selectCategory = selectCategory;
window.showAll = showAll;
window.scrollToTop = scrollToTop;
window.aboutSouqna = aboutSouqna;
window.loadListings = loadListings;
window.publishListing = publishListing;
window.deleteListing = deleteListing;
