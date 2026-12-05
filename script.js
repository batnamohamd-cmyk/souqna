
"use strict";

// =====================================
// SOUQNA - Main JavaScript
// =====================================

let selectedCategory = "";

// عناصر البحث
function getSearchValue() {
  const input = document.getElementById("search");
  return input ? input.value.trim().toLowerCase() : "";
}

// البحث في المنتجات والأقسام
function searchItems() {
  selectedCategory = "";

  const value = getSearchValue();

  document.querySelectorAll(".category, .product").forEach(item => {
    const content = item.textContent.toLowerCase();
    item.hidden = value !== "" && !content.includes(value);
  });
}

// اختيار قسم
function selectCategory(category) {
  const input = document.getElementById("search");

  if (input) input.value = "";

  selectedCategory = category.trim().toLowerCase();

  document.querySelectorAll(".category").forEach(item => {
    item.hidden = false;
  });

  document.querySelectorAll(".product").forEach(product => {
    const content = product.textContent.toLowerCase();
    product.hidden = !content.includes(selectedCategory);
  });

  const section = document.querySelector(".products");

  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}

// إظهار جميع المنتجات والأقسام
function showAll() {
  selectedCategory = "";

  document.querySelectorAll(".category, .product").forEach(item => {
    item.hidden = false;
  });

  const input = document.getElementById("search");

  if (input) input.value = "";
}

// الانتقال إلى أعلى الصفحة
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// معلومات سوقنا
function aboutSouqna() {
  alert(
    "سوقنا Souqna\n\n" +
    "منصة تجمع التجارة والفنون والمواهب.\n" +
    "نبدأ من الجزائر ونتطلع إلى العالم."
  );
}

// =====================================
// نموذج إضافة إعلان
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

  // فتح النموذج
  openButton.addEventListener("click", () => {
    publishBox.hidden = false;
    publishBox.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  // إغلاق النموذج
  if (cancelButton) {
    cancelButton.addEventListener("click", () => {
      publishBox.hidden = true;
      clearImagePreview();

      if (message) message.textContent = "";
    });
  }

  // معاينة الصور
  let previewUrls = [];

  function clearImagePreview() {
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    previewUrls = [];

    if (imagePreview) imagePreview.innerHTML = "";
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

  // التحقق من بيانات الإعلان
  publishForm.addEventListener("submit", event => {
    event.preventDefault();
    validateListing();
  });

  // دعم الزر إذا كان type="button"
  if (publishButton) {
    publishButton.addEventListener("click", validateListing);
  }

  function validateListing() {
    const category = document.getElementById("listingCategory");
    const title = document.getElementById("listingTitle");
    const price = document.getElementById("listingPrice");
    const currency = document.getElementById("listingCurrency");
    const description = document.getElementById("listingDescription");
    const phone = document.getElementById("listingPhone");
    const city = document.getElementById("listingCity");

    if (!category || !title || !price || !currency ||
        !description || !phone || !city) {
      if (message) message.textContent = "تعذر العثور على بعض خانات الإعلان.";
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

    if (!Number.isFinite(Number(price.value)) || Number(price.value) < 0) {
      if (message) {
        message.textContent = "يرجى إدخال سعر صحيح.";
      }
      return;
    }

    const files = imageInput
      ? Array.from(imageInput.files || [])
      : [];

    if (files.length === 0) {
      if (message) {
        message.textContent = "يرجى اختيار صورة واحدة على الأقل.";
      }
      return;
    }

    if (message) {
      message.textContent =
        "تم التحقق من بيانات إعلانك بنجاح. بقي ربط التخزين وقاعدة البيانات لتفعيل النشر الفعلي.";
    }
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
