
"use strict";

// =====================================
// SOUQNA - Main JavaScript
// =====================================

let selectedCategory = "";
let previewUrls = [];

// =====================================
// Firebase
// =====================================

function getFirebase() {
  return window.souqnaFirebase || null;
}

// =====================================
// البحث والأقسام
// =====================================

function getSearchValue() {
  const input = document.getElementById("search");
  return input ? input.value.trim().toLowerCase() : "";
}

function searchItems() {
  selectedCategory = "";
  const value = getSearchValue();

  document.querySelectorAll(".category, .product").forEach(item => {
    const content = item.textContent.toLowerCase();
    item.hidden = value !== "" && !content.includes(value);
  });
}

function selectCategory(category) {
  const input = document.getElementById("search");

  if (input) input.value = "";

  selectedCategory = category.trim().toLowerCase();

  document.querySelectorAll(".category").forEach(item => {
    item.hidden = false;
  });

  document.querySelectorAll(".product").forEach(product => {
    const productCategory =
      (product.dataset.category || product.textContent).toLowerCase();

    product.hidden = !productCategory.includes(selectedCategory);
  });

  const section = document.getElementById("listingsGrid");

  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}

function showAll() {
  selectedCategory = "";

  document.querySelectorAll(".category, .product").forEach(item => {
    item.hidden = false;
  });

  const input = document.getElementById("search");
  if (input) input.value = "";
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function aboutSouqna() {
  alert(
    "سوقنا Souqna\n\n" +
    "منصة تجمع التجارة والفنون والمواهب.\n" +
    "نبدأ من الجزائر ونتطلع إلى العالم."
  );
}

// =====================================
// معاينة الصور
// =====================================

function clearImagePreview() {
  previewUrls.forEach(url => URL.revokeObjectURL(url));
  previewUrls = [];

  const imagePreview = document.getElementById("imagePreview");
  if (imagePreview) imagePreview.innerHTML = "";
}

// =====================================
// فتح وإغلاق نموذج الإعلان
// =====================================

function setupPublishForm() {
  const openButton = document.getElementById("openPublishButton");
  const publishBox = document.getElementById("publishBox");
  const cancelButton = document.getElementById("cancelPublishButton");
  const publishForm = document.getElementById("publishForm");
  const imageInput = document.getElementById("listingImages");
  const imagePreview = document.getElementById("imagePreview");
  const message = document.getElementById("publishMessage");
  const publishButton = document.getElementById("publishButton");

  if (!openButton || !publishBox || !publishForm) return;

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
      publishForm.reset();
      clearImagePreview();

      if (message) message.textContent = "";
    });
  }

  if (imageInput && imagePreview) {
    imageInput.addEventListener("change", () => {
      clearImagePreview();

      const files = Array.from(imageInput.files || []);

      if (files.length > 6) {
        imageInput.value = "";
        if (message) {
          message.textContent = "يمكنك اختيار 6 صور كحد أقصى.";
        }
        return;
      }

      if (message) message.textContent = "";

      files.forEach(file => {
        if (!file.type.startsWith("image/")) return;

        const imageUrl = URL.createObjectURL(file);
        previewUrls.push(imageUrl);

        const img = document.createElement("img");
        img.src = imageUrl;
        img.alt = "معاينة صورة الإعلان";

        imagePreview.appendChild(img);
      });
    });
  }

  publishForm.addEventListener("submit", event => {
    event.preventDefault();
    publishListing();
  });

  if (publishButton) {
    publishButton.addEventListener("click", publishListing);
  }
}

// =====================================
// نشر إعلان في Firestore
// =====================================

let publishing = false;

async function publishListing() {
  if (publishing) return;

  const firebase = getFirebase();
  const message = document.getElementById("publishMessage");
  const publishButton = document.getElementById("publishButton");
  const imageInput = document.getElementById("listingImages");

  if (!firebase) {
    if (message) {
      message.textContent = "تعذر الاتصال بقاعدة البيانات. أعد تحميل الصفحة.";
    }
    return;
  }

  const user = firebase.auth.currentUser;

  if (!user) {
    if (message) {
      message.textContent = "يجب تسجيل الدخول أولاً قبل نشر إعلان.";
    }
    return;
  }

  const category = document.getElementById("listingCategory");
  const title = document.getElementById("listingTitle");
  const price = document.getElementById("listingPrice");
  const currency = document.getElementById("listingCurrency");
  const description = document.getElementById("listingDescription");
  const phone = document.getElementById("listingPhone");
  const city = document.getElementById("listingCity");

  if (!category || !title || !price || !currency ||
      !description || !phone || !city) {
    if (message) {
      message.textContent = "تعذر العثور على بعض خانات الإعلان.";
    }
    return;
  }

  if (!category.value || !title.value.trim() ||
      !price.value.trim() || !description.value.trim() ||
      !phone.value.trim() || !city.value.trim()) {
    if (message) {
      message.textContent = "يرجى ملء جميع خانات الإعلان.";
    }
    return;
  }

  const numericPrice = Number(price.value);

  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    if (message) {
      message.textContent = "يرجى إدخال سعر صحيح.";
    }
    return;
  }

  const files = imageInput
    ? Array.from(imageInput.files || [])
    : [];

  if (files.length > 0) {
    if (message) {
      message.textContent =
        "نشر الصور غير متاح حالياً. أزل الصور وانشر الإعلان النصي مؤقتاً.";
    }
    return;
  }

  publishing = true;

  if (publishButton) publishButton.disabled = true;
  if (message) message.textContent = "جارٍ نشر إعلانك...";

  try {
    await firebase.addDoc(
      firebase.collection(firebase.db, "listings"),
      {
        userId: user.uid,
        title: title.value.trim(),
        category: category.value,
        price: numericPrice,
        currency: currency.value,
        description: description.value.trim(),
        phone: phone.value.trim(),
        city: city.value.trim(),
        createdAt: firebase.serverTimestamp()
      }
    );

    if (message) {
      message.textContent = "تم نشر إعلانك بنجاح!";
    }

    const form = document.getElementById("publishForm");
    if (form) form.reset();

    clearImagePreview();

    await loadListings();

  } catch (error) {
    console.error("Publish listing error:", error);

    if (message) {
      message.textContent =
        "تعذر نشر الإعلان. تحقق من اتصال الإنترنت وصلاحيات قاعدة البيانات.";
    }

  } finally {
    publishing = false;
    if (publishButton) publishButton.disabled = false;
  }
}

// =====================================
// عرض الإعلانات
// =====================================

async function loadListings() {
  const firebase = getFirebase();
  const grid = document.getElementById("listingsGrid");

  if (!firebase || !grid) return;

  grid.innerHTML = "<p>جارٍ تحميل الإعلانات...</p>";

  try {
    const listingsQuery = firebase.query(
      firebase.collection(firebase.db, "listings"),
      firebase.orderBy("createdAt", "desc")
    );

    const snapshot = await firebase.getDocs(listingsQuery);

    grid.innerHTML = "";

    if (snapshot.empty) {
      grid.innerHTML =
        '<p id="emptyListings">لا توجد إعلانات منشورة حالياً. كن أول من يضيف إعلاناً!</p>';
      return;
    }

    snapshot.forEach(documentSnapshot => {
      const listing = documentSnapshot.data();
      const listingId = documentSnapshot.id;

      const card = document.createElement("div");
      card.className = "product";
      card.dataset.category = listing.category || "";

      const picture = document.createElement("div");
      picture.className = "picture";
      picture.textContent = "📦";

      const categoryText = document.createElement("p");
      categoryText.textContent = listing.category || "";

      const titleText = document.createElement("h4");
      titleText.textContent = listing.title || "إعلان";

      const priceText = document.createElement("div");
      priceText.className = "price";
      priceText.textContent =
        `${listing.price} ${listing.currency || "DZD"}`;

      const descriptionText = document.createElement("p");
      descriptionText.textContent = listing.description || "";

      const cityText = document.createElement("p");
      cityText.textContent = "المدينة: " + (listing.city || "");

      const phoneText = document.createElement("p");
      phoneText.textContent = "الهاتف: " + (listing.phone || "");

      card.appendChild(picture);
      card.appendChild(categoryText);
      card.appendChild(titleText);
      card.appendChild(priceText);
      card.appendChild(descriptionText);
      card.appendChild(cityText);
      card.appendChild(phoneText);

      const currentUser = firebase.auth.currentUser;

      if (currentUser && currentUser.uid === listing.userId) {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "حذف إعلاني";

        deleteButton.addEventListener("click", () => {
          deleteListing(listingId);
        });

        card.appendChild(deleteButton);
      }

      grid.appendChild(card);
    });

    if (getSearchValue() || selectedCategory) {
      applyCurrentFilters();
    }

  } catch (error) {
    console.error("Load listings error:", error);

    grid.innerHTML =
      "<p>تعذر تحميل الإعلانات. تحقق من صلاحيات قاعدة البيانات.</p>";
  }
}

// =====================================
// حذف إعلان
// =====================================

async function deleteListing(listingId) {
  const firebase = getFirebase();

  if (!firebase) return;

  const user = firebase.auth.currentUser;

  if (!user) {
    alert("يجب تسجيل الدخول أولاً.");
    return;
  }

  if (!confirm("هل تريد حذف هذا الإعلان؟")) return;

  try {
    await firebase.deleteDoc(
      firebase.doc(firebase.db, "listings", listingId)
    );

    alert("تم حذف الإعلان بنجاح.");
    await loadListings();

  } catch (error) {
    console.error("Delete listing error:", error);
    alert("تعذر حذف الإعلان. تحقق من صلاحيات قاعدة البيانات.");
  }
}

// =====================================
// تطبيق البحث والتصفية
// =====================================

function applyCurrentFilters() {
  const searchValue = getSearchValue();

  document.querySelectorAll(".product").forEach(product => {
    const content = product.textContent.toLowerCase();
    const category = (product.dataset.category || "").toLowerCase();

    const matchesSearch =
      !searchValue || content.includes(searchValue);

    const matchesCategory =
      !selectedCategory ||
      category.includes(selectedCategory) ||
      content.includes(selectedCategory);

    product.hidden = !(matchesSearch && matchesCategory);
  });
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
  } else {
    console.error("Firebase connection is not ready.");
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
