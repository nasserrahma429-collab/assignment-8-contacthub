

var addContactBtn = document.getElementById("addContactBtn");
var modalEl = document.getElementById("addContactModal");
var contactModal = modalEl ? bootstrap.Modal.getOrCreateInstance(modalEl) : null;

var contactForm = document.getElementById("contactForm");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");
var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");

var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");

var searchInput = document.querySelector('.search-bar input[type="text"]');
var rowData = document.getElementById("rowdata");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var totalContactsEl = document.getElementById("totalContacts");
var favoritesCountEl = document.getElementById("favoritesCount");
var emergencyCountEl = document.getElementById("emergencyCount");
var contactsCountEl = document.getElementById("contactsCount");



var STORAGE_KEY = "contactHubContacts";
var contacts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
var currentEditIndex = null;
var currentPhotoData = "";



function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}



function escapeHTML(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}


function getInitials(name) {
  var parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}


function renderAvatarHTML(contact, extraClass) {
  var cls = extraClass || "";
  if (contact.photo) {
    return '<div class="contact-avatar ' + cls + '"><img src="' + contact.photo + '" alt="' + escapeHTML(contact.fullName) + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" /></div>';
  }
  return '<div class="contact-avatar ' + cls + '">' + escapeHTML(getInitials(contact.fullName)) + "</div>";
}


if (photoInput) {
  photoInput.addEventListener("change", function () {
    var file = this.files && this.files[0];
    if (!file) return;

    var reader = new FileReader();
    reader.onload = function (e) {
      currentPhotoData = e.target.result;
      if (photoPreview) {
        photoPreview.innerHTML = '<img src="' + currentPhotoData + '" alt="Preview" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />';
      }
    };
    reader.readAsDataURL(file);
  });
}


function resetForm() {
  if (contactForm) contactForm.reset();
  currentPhotoData = "";
  currentEditIndex = null;
  if (photoPreview) {
    photoPreview.innerHTML = '<i class="fas fa-user"></i>';
  }
  if (saveContactBtn) saveContactBtn.classList.remove("d-none");
  if (updateContactBtn) updateContactBtn.classList.add("d-none");
}

if (addContactBtn) {
  addContactBtn.addEventListener("click", resetForm);
}


function validateContactForm() {
  var name = fullNameInput.value.trim();
  var phone = phoneNumberInput.value.trim();
  var email = emailAddressInput.value.trim();

  if (!name) {
    Swal.fire({
      icon: "warning",
      title: "Full Name is required",
      text: "Please enter the contact's full name.",
    });
    fullNameInput.focus();
    return false;
  }

  var phoneDigits = phone.replace(/[^\d]/g, "");
  if (!phone || phoneDigits.length < 7 || phoneDigits.length > 15) {
    Swal.fire({
      icon: "warning",
      title: "Invalid Phone Number",
      text: "Please enter a valid phone number (7 to 15 digits).",
    });
    phoneNumberInput.focus();
    return false;
  }

  if (email) {
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Email Address",
        text: "Please enter a valid email address or leave it empty.",
      });
      emailAddressInput.focus();
      return false;
    }
  }

  return true;
}

function getFormData() {
  return {
    fullName: fullNameInput.value.trim(),
    phoneNumber: phoneNumberInput.value.trim(),
    emailAddress: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value || "other",
    notes: notesInput.value.trim(),
    isFavorite: Boolean(isFavoriteInput && isFavoriteInput.checked),
    isEmergency: Boolean(isEmergencyInput && isEmergencyInput.checked),
    photo: currentPhotoData,
  };
}



function addContact() {
  if (!validateContactForm()) return;

  var newContact = getFormData();
  contacts.push(newContact);
  saveToStorage();
  renderAll();

  if (contactModal) contactModal.hide();
  resetForm();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact has been added successfully.",
    timer: 1800,
    timerProgressBar: true,
    showConfirmButton: false,
  });
}


function startEditContact(index) {
  var contact = contacts[index];
  if (!contact) return;

  currentEditIndex = index;
  currentPhotoData = contact.photo || "";

  fullNameInput.value = contact.fullName || "";
  phoneNumberInput.value = contact.phoneNumber || "";
  emailAddressInput.value = contact.emailAddress || "";
  addressInput.value = contact.address || "";
  groupInput.value = contact.group || "other";
  notesInput.value = contact.notes || "";
  if (isFavoriteInput) isFavoriteInput.checked = Boolean(contact.isFavorite);
  if (isEmergencyInput) isEmergencyInput.checked = Boolean(contact.isEmergency);

  if (photoPreview) {
    photoPreview.innerHTML = contact.photo
      ? '<img src="' + contact.photo + '" alt="Preview" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />'
      : '<i class="fas fa-user"></i>';
  }

  if (saveContactBtn) saveContactBtn.classList.add("d-none");
  if (updateContactBtn) updateContactBtn.classList.remove("d-none");

  if (contactModal) contactModal.show();
}


function updateContact() {
  if (currentEditIndex === null || !contacts[currentEditIndex]) return;
  if (!validateContactForm()) return;

  contacts[currentEditIndex] = getFormData();
  saveToStorage();
  renderAll();

  if (contactModal) contactModal.hide();
  resetForm();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact has been updated successfully.",
    timer: 1800,
    timerProgressBar: true,
    showConfirmButton: false,
  });
}


function deleteContact(index) {
  var contact = contacts[index];
  if (!contact) return;

  Swal.fire({
    title: "Are you sure?",
    text: 'Do you really want to delete "' + contact.fullName + '"?',
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc3545",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      saveToStorage();
      renderAll();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been removed.",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}


function toggleFavorite(index) {
  if (!contacts[index]) return;
  contacts[index].isFavorite = !contacts[index].isFavorite;
  saveToStorage();
  renderAll();
}

function toggleEmergency(index) {
  if (!contacts[index]) return;
  contacts[index].isEmergency = !contacts[index].isEmergency;
  saveToStorage();
  renderAll();
}


function updateStats() {
  var total = contacts.length;
  var favCount = contacts.filter(function (c) {
    return c.isFavorite;
  }).length;
  var emCount = contacts.filter(function (c) {
    return c.isEmergency;
  }).length;

  if (totalContactsEl) totalContactsEl.textContent = total;
  if (favoritesCountEl) favoritesCountEl.textContent = favCount;
  if (emergencyCountEl) emergencyCountEl.textContent = emCount;
  if (contactsCountEl) contactsCountEl.textContent = total;
}

function renderSidebars() {
  if (favoritesList) {
    var favItems = contacts
      .map(function (c, idx) {
        return {
          fullName: c.fullName,
          phoneNumber: c.phoneNumber,
          isFavorite: c.isFavorite,
          idx: idx,
        };
      })
      .filter(function (c) {
        return c.isFavorite;
      });

    favoritesList.innerHTML = favItems.length
      ? favItems
          .map(function (c) {
            return (
              '<div class="sidebar-contact-card">' +
              '<div class="sidebar-contact-avatar">' +
              escapeHTML(getInitials(c.fullName)) +
              "</div>" +
              '<div class="sidebar-contact-info">' +
              "<h5>" +
              escapeHTML(c.fullName) +
              "</h5>" +
              "<p>" +
              escapeHTML(c.phoneNumber) +
              "</p>" +
              "</div>" +
              '<a href="tel:' +
              escapeHTML(c.phoneNumber) +
              '" class="sidebar-call-btn favorites-call" title="Call">' +
              '<i class="fas fa-phone"></i>' +
              "</a>" +
              "</div>"
            );
          })
          .join("")
      : '<p class="text-muted small mb-0">No favorite contacts yet.</p>';
  }

  if (emergencyList) {
    var emItems = contacts
      .map(function (c, idx) {
        return {
          fullName: c.fullName,
          phoneNumber: c.phoneNumber,
          isEmergency: c.isEmergency,
          idx: idx,
        };
      })
      .filter(function (c) {
        return c.isEmergency;
      });

    emergencyList.innerHTML = emItems.length
      ? emItems
          .map(function (c) {
            return (
              '<div class="sidebar-contact-card">' +
              '<div class="sidebar-contact-avatar">' +
              escapeHTML(getInitials(c.fullName)) +
              "</div>" +
              '<div class="sidebar-contact-info">' +
              "<h5>" +
              escapeHTML(c.fullName) +
              "</h5>" +
              "<p>" +
              escapeHTML(c.phoneNumber) +
              "</p>" +
              "</div>" +
              '<a href="tel:' +
              escapeHTML(c.phoneNumber) +
              '" class="sidebar-call-btn" title="Call">' +
              '<i class="fas fa-phone"></i>' +
              "</a>" +
              "</div>"
            );
          })
          .join("")
      : '<p class="text-muted small mb-0">No emergency contacts yet.</p>';
  }
}



function displayContacts(list) {
  var items = list || contacts;
 var rowEl = document.getElementById("rowData");
if (!rowEl) return;

  if (!items.length) {
    rowEl.innerHTML = '<div class="col-12"><p class="alert alert-secondary text-center mb-0">No contacts found.</p></div>';
    return;
  }

  rowEl.innerHTML = items
    .map(function (contact) {
      var realIndex = contacts.indexOf(contact);
      var favClass = contact.isFavorite ? "active" : "";
      var emClass = contact.isEmergency ? "active" : "";
      var groupLabel = contact.group
        ? contact.group.charAt(0).toUpperCase() + contact.group.slice(1)
        : "Other";

      return (
        '<div class="col-md-6">' +
          '<div class="contact-card">' +
            '<div class="contact-header">' +
              renderAvatarHTML(contact) +
              '<div class="contact-info">' +
                '<h4>' + escapeHTML(contact.fullName) + '</h4>' +
              '</div>' +
            '</div>' +
            '<div class="contact-details">' +
              '<div class="contact-detail phone">' +
                '<i class="fas fa-phone"></i>' +
                '<span>' + escapeHTML(contact.phoneNumber) + '</span>' +
              '</div>' +
              (contact.emailAddress
                ? '<div class="contact-detail email">' +
                    '<i class="fas fa-envelope"></i>' +
                    '<span>' + escapeHTML(contact.emailAddress) + '</span>' +
                  '</div>'
                : "") +
              (contact.address
                ? '<div class="contact-detail address">' +
                    '<i class="fas fa-map-marker-alt"></i>' +
                    '<span>' + escapeHTML(contact.address) + '</span>' +
                  '</div>'
                : "") +
            '</div>' +
            '<div class="contact-tags">' +
              '<span class="tag ' + escapeHTML(contact.group || "other") + '">' +
                escapeHTML(groupLabel) +
              '</span>' +
              (contact.isEmergency
                ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>'
                : "") +
            '</div>' +
            '<div class="contact-actions">' +
              '<a href="tel:' + escapeHTML(contact.phoneNumber) + '" class="contact-action call" title="Call">' +
                '<i class="fas fa-phone"></i>' +
              '</a>' +
              (contact.emailAddress
                ? '<a href="mailto:' + escapeHTML(contact.emailAddress) + '" class="contact-action email" title="Email">' +
                    '<i class="fas fa-envelope"></i>' +
                  '</a>'
                : "") +
              '<button type="button" class="contact-action favorite ' + favClass + '" title="Favorite" onclick="toggleFavorite(\'' + realIndex + '\')">' +
                '<i class="' + (contact.isFavorite ? "fas" : "far") + ' fa-star"></i>' +
              '</button>' +
              '<button type="button" class="contact-action emergency ' + emClass + '" title="Emergency" onclick="toggleEmergency(\'' + realIndex + '\')">' +
                '<i class="' + (contact.isEmergency ? "fas" : "far") + ' fa-heart"></i>' +
              '</button>' +
              '<button type="button" class="contact-action" title="Edit" onclick="startEditContact(\'' + realIndex + '\')">' +
                '<i class="fas fa-edit"></i>' +
              '</button>' +
              '<button type="button" class="contact-action delete" title="Delete" onclick="deleteContact(\'' + realIndex + '\')">' +
                '<i class="fas fa-trash"></i>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    })
    .join("");
}



function handleSearch() {
  var query = (searchInput ? searchInput.value : "").trim().toLowerCase();
  if (!query) {
    displayContacts(contacts);
    return;
  }

  var filtered = contacts.filter(function (c) {
    var nameMatch = (c.fullName || "").toLowerCase().includes(query);
    var phoneMatch = (c.phoneNumber || "").toLowerCase().includes(query);
    var emailMatch = (c.emailAddress || "").toLowerCase().includes(query);
    return nameMatch || phoneMatch || emailMatch;
  });

  displayContacts(filtered);
}

function renderAll() {
  updateStats();
  renderSidebars();
  handleSearch();
}


if (saveContactBtn) {
  saveContactBtn.addEventListener("click", addContact);
}

if (updateContactBtn) {
  updateContactBtn.addEventListener("click", updateContact);
}

if (searchInput) {
  searchInput.addEventListener("input", handleSearch);
}

if (contactForm) {
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (currentEditIndex !== null) {
      updateContact();
    } else {
      addContact();
    }
  });
}

renderAll();