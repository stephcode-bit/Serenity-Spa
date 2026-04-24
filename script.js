/* =========================================================
   SERENITY SPA — SETTINGS PAGE JAVASCRIPT
   Interactive functionality for the settings interface
   ========================================================= */

(function () {
  'use strict';

  // ---- DOM References ----
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const sidebar = $('#sidebar');
  const sidebarOverlay = $('#sidebarOverlay');
  const hamburgerBtn = $('#hamburgerBtn');
  const navItems = $$('.nav-item[data-section]');
  const sections = $$('.settings-section');
  const toastContainer = $('#toastContainer');
  const confirmModal = $('#confirmModal');
  const modalTitle = $('#modalTitle');
  const modalMessage = $('#modalMessage');
  const modalCancelBtn = $('#modalCancelBtn');
  const modalConfirmBtn = $('#modalConfirmBtn');
  const modalCloseBtn = $('#modalCloseBtn');

  // =========================================================
  // INITIALIZATION
  // =========================================================
  document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    if (window.lucide) {
      lucide.createIcons();
    }

    // Apply saved theme preferences
    applyThemePreferences();

    // Bind event listeners
    bindNavigation();
    bindMobileMenu();
    bindToggles();
    bindBusinessHours();
    bindSaveButtons();
    bindCancelButtons();
    bindServicesCRUD();
    bindStaffCRUD();
    bindColorPickers();
    bindLogoUpload();
    bindDarkMode();
    bindCompactMode();
    bindDataActions();
    bindKeyboardNavigation();
  });

  // =========================================================
  // SECTION NAVIGATION
  // =========================================================
  function bindNavigation() {
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = item.dataset.section;
        navigateToSection(sectionId);

        // Close mobile sidebar
        closeMobileSidebar();
      });

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.click();
        }
      });
    });

    // Handle hash changes from URL
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
  }

  function navigateToSection(sectionId) {
    // Update active nav item
    navItems.forEach(nav => {
      nav.classList.remove('active');
      nav.removeAttribute('aria-current');
      if (nav.dataset.section === sectionId) {
        nav.classList.add('active');
        nav.setAttribute('aria-current', 'page');
      }
    });

    // Show the target section, hide others
    sections.forEach(section => {
      if (section.id === sectionId) {
        section.classList.add('active');
        // Scroll to top of content area
        section.scrollTop = 0;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        section.classList.remove('active');
      }
    });

    // Update URL hash
    history.replaceState(null, '', `#${sectionId}`);
  }

  function handleHashChange() {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const matchingSection = $(`#${hash}`);
      if (matchingSection) {
        navigateToSection(hash);
      }
    }
  }

  // =========================================================
  // MOBILE MENU
  // =========================================================
  function bindMobileMenu() {
    hamburgerBtn.addEventListener('click', toggleMobileSidebar);
    sidebarOverlay.addEventListener('click', closeMobileSidebar);
  }

  function toggleMobileSidebar() {
    const isOpen = sidebar.classList.contains('open');
    if (isOpen) {
      closeMobileSidebar();
    } else {
      openMobileSidebar();
    }
  }

  function openMobileSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('visible');
    sidebarOverlay.setAttribute('aria-hidden', 'false');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('visible');
    sidebarOverlay.setAttribute('aria-hidden', 'true');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // =========================================================
  // TOGGLE SWITCHES
  // =========================================================
  function bindToggles() {
    $$('.toggle-switch input').forEach(toggle => {
      toggle.addEventListener('change', () => {
        // Visual feedback: brief scale animation
        const slider = toggle.nextElementSibling;
        slider.style.transform = 'scale(0.92)';
        setTimeout(() => {
          slider.style.transform = '';
        }, 150);
      });
    });
  }

  // =========================================================
  // BUSINESS HOURS TOGGLES
  // =========================================================
  function bindBusinessHours() {
    // When a day toggle changes, enable/disable time inputs
    const hoursTable = $('#business-profile .data-table');
    if (!hoursTable) return;

    const rows = hoursTable.querySelectorAll('tbody tr');
    rows.forEach(row => {
      const toggle = row.querySelector('.toggle-switch input');
      const timeInputs = row.querySelectorAll('.time-input');

      if (toggle && timeInputs.length) {
        toggle.addEventListener('change', () => {
          const isOn = toggle.checked;
          timeInputs.forEach(input => {
            input.disabled = !isOn;
          });
        });
      }
    });
  }

  // =========================================================
  // SAVE BUTTONS
  // =========================================================
  function bindSaveButtons() {
    const saveButtons = [
      { id: 'saveBiz', section: 'Business Profile', validate: validateBusinessProfile },
      { id: 'saveServices', section: 'Services & Pricing', validate: null },
      { id: 'saveBooking', section: 'Booking Settings', validate: null },
      { id: 'saveNotifications', section: 'Notifications', validate: null },
      { id: 'savePayments', section: 'Payment & Billing', validate: validatePayments },
      { id: 'saveStaff', section: 'Staff Management', validate: null },
      { id: 'saveAppearance', section: 'Appearance & Branding', validate: null },
      { id: 'saveSecurity', section: 'Privacy & Security', validate: validateSecurity },
    ];

    saveButtons.forEach(({ id, section, validate }) => {
      const btn = $(`#${id}`);
      if (!btn) return;

      btn.addEventListener('click', () => {
        // Clear previous validation states
        clearValidation(btn.closest('.settings-section'));

        // Run validation if defined
        if (validate) {
          const isValid = validate(btn.closest('.settings-section'));
          if (!isValid) {
            showToast('Please fix the errors before saving.', 'error');
            return;
          }
        }

        // Simulate save
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span> Saving...';

        setTimeout(() => {
          btn.disabled = false;
          btn.innerHTML = '';
          if (window.lucide) {
            btn.innerHTML = '<i data-lucide="check"></i> Save Changes';
            lucide.createIcons({ nodes: [btn] });
          }

          showToast(`${section} settings saved successfully!`, 'success');
        }, 800);
      });
    });
  }

  // =========================================================
  // CANCEL BUTTONS
  // =========================================================
  function bindCancelButtons() {
    $$('.form-actions .btn-ghost').forEach(btn => {
      btn.addEventListener('click', () => {
        // Clear validation states in the current section
        const section = btn.closest('.settings-section');
        if (section) {
          clearValidation(section);
          showToast('Changes discarded.', 'info');
        }
      });
    });
  }

  // =========================================================
  // FORM VALIDATION
  // =========================================================
  function validateBusinessProfile(section) {
    let isValid = true;

    // Business name
    const name = section.querySelector('#biz-name');
    if (!name || !name.value.trim()) {
      markFieldError(name, 'Business name is required.');
      isValid = false;
    } else {
      markFieldSuccess(name);
    }

    // Phone
    const phone = section.querySelector('#biz-phone');
    if (!phone || !phone.value.trim()) {
      markFieldError(phone, 'Phone number is required.');
      isValid = false;
    } else if (!/^[\d\s\-\(\)\+]+$/.test(phone.value.trim())) {
      markFieldError(phone, 'Please enter a valid phone number.');
      isValid = false;
    } else {
      markFieldSuccess(phone);
    }

    // Email
    const email = section.querySelector('#biz-email');
    if (!email || !email.value.trim()) {
      markFieldError(email, 'Email address is required.');
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      markFieldError(email, 'Please enter a valid email address.');
      isValid = false;
    } else {
      markFieldSuccess(email);
    }

    // City
    const city = section.querySelector('#biz-city');
    if (!city || !city.value.trim()) {
      markFieldError(city, 'City is required.');
      isValid = false;
    } else {
      markFieldSuccess(city);
    }

    // ZIP
    const zip = section.querySelector('#biz-zip');
    if (!zip || !zip.value.trim()) {
      markFieldError(zip, 'ZIP code is required.');
      isValid = false;
    } else {
      markFieldSuccess(zip);
    }

    return isValid;
  }

  function validatePayments(section) {
    let isValid = true;

    const taxRate = section.querySelector('#tax-rate');
    if (taxRate) {
      const val = parseFloat(taxRate.value);
      if (isNaN(val) || val < 0 || val > 25) {
        markFieldError(taxRate, 'Tax rate must be between 0 and 25%.');
        isValid = false;
      } else {
        markFieldSuccess(taxRate);
      }
    }

    return isValid;
  }

  function validateSecurity(section) {
    // No critical validation for security section currently
    return true;
  }

  function markFieldError(field, message) {
    if (!field) return;
    const group = field.closest('.form-group');
    if (!group) return;

    field.classList.add('error');
    field.classList.remove('success');

    // Add error message if not exists
    let errorEl = group.querySelector('.error-text');
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.className = 'error-text';
      group.appendChild(errorEl);
    }
    errorEl.textContent = message;
    group.classList.add('has-error');
  }

  function markFieldSuccess(field) {
    if (!field) return;
    const group = field.closest('.form-group');
    if (!group) return;

    field.classList.remove('error');
    field.classList.add('success');
    group.classList.remove('has-error');
  }

  function clearValidation(section) {
    if (!section) return;
    section.querySelectorAll('.error-text').forEach(el => el.remove());
    section.querySelectorAll('.has-error').forEach(el => el.classList.remove('has-error'));
    section.querySelectorAll('.error, .success').forEach(el => {
      el.classList.remove('error', 'success');
    });
  }

  // =========================================================
  // SERVICES CRUD
  // =========================================================
  function bindServicesCRUD() {
    const addBtn = $('#addServiceBtn');
    const tableBody = $('#servicesTableBody');

    if (addBtn && tableBody) {
      addBtn.addEventListener('click', () => {
        addServiceRow(tableBody);
      });
    }

    // Delete buttons (delegated)
    if (tableBody) {
      tableBody.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
          const row = deleteBtn.closest('tr');
          if (row) {
            showModal(
              'Delete Service',
              'Are you sure you want to remove this service from your menu?',
              () => {
                row.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
                row.style.opacity = '0';
                row.style.transform = 'translateX(-20px)';
                setTimeout(() => {
                  row.remove();
                  showToast('Service removed.', 'info');
                }, 250);
              }
            );
          }
        }
      });
    }
  }

  function addServiceRow(tableBody) {
    const categories = [
      { value: 'massage', label: 'Massage' },
      { value: 'facial', label: 'Facial' },
      { value: 'body', label: 'Body Treatment' },
      { value: 'nail', label: 'Nail Care' },
      { value: 'hair', label: 'Hair Removal' },
      { value: 'wellness', label: 'Wellness' },
    ];

    const categoryOptions = categories.map(c =>
      `<option value="${c.value}">${c.label}</option>`
    ).join('');

    const row = document.createElement('tr');
    row.style.animation = 'fadeInUp 0.3s ease';
    row.innerHTML = `
      <td><input type="text" value="" class="inline-input" placeholder="Service name" aria-label="Service name"></td>
      <td>
        <select class="inline-select" aria-label="Category">
          ${categoryOptions}
        </select>
      </td>
      <td><input type="number" value="60" min="15" step="15" class="inline-input inline-input-sm" aria-label="Duration"> <span class="unit">min</span></td>
      <td><span class="currency">$</span><input type="number" value="0" min="0" step="5" class="inline-input inline-input-sm" aria-label="Price"></td>
      <td class="actions-col">
        <button class="btn-icon edit-btn" aria-label="Edit service" title="Edit"><i data-lucide="pencil"></i></button>
        <button class="btn-icon delete-btn" aria-label="Delete service" title="Delete"><i data-lucide="trash-2"></i></button>
      </td>
    `;

    tableBody.appendChild(row);

    // Re-initialize lucide icons for new row
    if (window.lucide) {
      lucide.createIcons({ nodes: [row] });
    }

    // Focus the new service name input
    const nameInput = row.querySelector('.inline-input');
    if (nameInput) {
      nameInput.focus();
    }

    showToast('New service added. Fill in the details.', 'success');
  }

  // =========================================================
  // STAFF MANAGEMENT
  // =========================================================
  function bindStaffCRUD() {
    const addStaffBtn = $('#addStaffBtn');
    const addStaffForm = $('#addStaffForm');
    const cancelAddStaff = $('#cancelAddStaff');
    const confirmAddStaff = $('#confirmAddStaff');
    const staffTableBody = $('#staffTableBody');

    // Toggle add staff form
    if (addStaffBtn && addStaffForm) {
      addStaffBtn.addEventListener('click', () => {
        const isVisible = addStaffForm.style.display !== 'none';
        addStaffForm.style.display = isVisible ? 'none' : 'block';
        if (!isVisible) {
          addStaffForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          addStaffForm.style.animation = 'fadeInUp 0.3s ease';
        }
      });
    }

    if (cancelAddStaff) {
      cancelAddStaff.addEventListener('click', () => {
        if (addStaffForm) addStaffForm.style.display = 'none';
        clearStaffForm();
      });
    }

    // Confirm add staff
    if (confirmAddStaff && staffTableBody) {
      confirmAddStaff.addEventListener('click', () => {
        const name = $('#staff-name');
        const role = $('#staff-role');
        const email = $('#staff-email');
        const phone = $('#staff-phone');
        const specialties = $('#staff-specialties');

        // Validate required fields
        let valid = true;
        clearValidation(addStaffForm);

        if (!name.value.trim()) {
          markFieldError(name, 'Name is required.');
          valid = false;
        }
        if (!role.value) {
          markFieldError(role, 'Please select a role.');
          valid = false;
        }
        if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
          markFieldError(email, 'Valid email is required.');
          valid = false;
        }
        if (!phone.value.trim()) {
          markFieldError(phone, 'Phone is required.');
          valid = false;
        }

        if (!valid) return;

        // Get role display name
        const roleText = role.options[role.selectedIndex]?.text || role.value;

        // Determine badge class based on role
        let badgeClass = 'badge-secondary';
        if (role.value === 'lead-therapist' || role.value === 'manager') badgeClass = 'badge-primary';
        if (role.value === 'wellness-coach') badgeClass = 'badge-accent';

        // Add row to table
        const row = document.createElement('tr');
        row.style.animation = 'fadeInUp 0.3s ease';
        row.innerHTML = `
          <td>${escapeHtml(name.value.trim())}</td>
          <td><span class="badge ${badgeClass}">${escapeHtml(roleText)}</span></td>
          <td>${escapeHtml(email.value.trim())}</td>
          <td>${escapeHtml(phone.value.trim())}</td>
          <td>${escapeHtml(specialties.value.trim() || '—')}</td>
          <td class="actions-col">
            <button class="btn-icon edit-btn" aria-label="Edit staff" title="Edit"><i data-lucide="pencil"></i></button>
            <button class="btn-icon delete-btn" aria-label="Remove staff" title="Delete"><i data-lucide="trash-2"></i></button>
          </td>
        `;

        staffTableBody.appendChild(row);

        if (window.lucide) {
          lucide.createIcons({ nodes: [row] });
        }

        // Bind delete for new row
        row.querySelector('.delete-btn')?.addEventListener('click', () => {
          showModal(
            'Remove Staff Member',
            `Are you sure you want to remove ${name.value.trim()} from your team?`,
            () => {
              row.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
              row.style.opacity = '0';
              row.style.transform = 'translateX(-20px)';
              setTimeout(() => {
                row.remove();
                showToast('Staff member removed.', 'info');
              }, 250);
            }
          );
        });

        // Hide form and clear
        addStaffForm.style.display = 'none';
        clearStaffForm();
        showToast(`${name.value.trim()} added to the team!`, 'success');
      });
    }

    // Delete existing staff (delegated)
    if (staffTableBody) {
      staffTableBody.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
          const row = deleteBtn.closest('tr');
          const staffName = row?.querySelector('td')?.textContent || 'this staff member';

          showModal(
            'Remove Staff Member',
            `Are you sure you want to remove ${staffName} from your team?`,
            () => {
              row.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
              row.style.opacity = '0';
              row.style.transform = 'translateX(-20px)';
              setTimeout(() => {
                row.remove();
                showToast('Staff member removed.', 'info');
              }, 250);
            }
          );
        }
      });
    }
  }

  function clearStaffForm() {
    const fields = ['#staff-name', '#staff-role', '#staff-email', '#staff-phone', '#staff-specialties'];
    fields.forEach(sel => {
      const el = $(sel);
      if (el) el.value = '';
    });
    clearValidation($('#addStaffForm'));
  }

  // =========================================================
  // COLOR PICKERS
  // =========================================================
  function bindColorPickers() {
    const colorPairs = [
      { picker: 'color-primary', hex: 'color-primary-hex' },
      { picker: 'color-secondary', hex: 'color-secondary-hex' },
      { picker: 'color-accent', hex: 'color-accent-hex' },
    ];

    colorPairs.forEach(({ picker, hex }) => {
      const colorInput = $(`#${picker}`);
      const hexInput = $(`#${hex}`);

      if (!colorInput || !hexInput) return;

      // Sync color → hex
      colorInput.addEventListener('input', () => {
        hexInput.value = colorInput.value.toUpperCase();
        updateLivePreview();
      });

      // Sync hex → color
      hexInput.addEventListener('input', () => {
        let val = hexInput.value.trim();
        if (!val.startsWith('#')) val = '#' + val;
        if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
          colorInput.value = val;
          updateLivePreview();
        }
      });

      hexInput.addEventListener('blur', () => {
        let val = hexInput.value.trim();
        if (!val.startsWith('#')) val = '#' + val;
        if (!/^#[0-9A-Fa-f]{6}$/.test(val)) {
          hexInput.value = colorInput.value.toUpperCase();
        }
      });
    });
  }

  function updateLivePreview() {
    const primary = $('#color-primary')?.value || '#4A7C59';
    const secondary = $('#color-secondary')?.value || '#C9A96E';
    const accent = $('#color-accent')?.value || '#B8A9C9';

    const previewHeader = $('#previewHeader');
    const previewBtn = $('.preview-btn');
    const previewMiniIcons = $$('.preview-mini-icon');

    if (previewHeader) previewHeader.style.background = primary;
    if (previewBtn) previewBtn.style.background = primary;

    if (previewMiniIcons[0]) previewMiniIcons[0].style.color = primary;
    if (previewMiniIcons[1]) previewMiniIcons[1].style.color = secondary;
    if (previewMiniIcons[2]) previewMiniIcons[2].style.color = accent;
  }

  // =========================================================
  // LOGO UPLOAD
  // =========================================================
  function bindLogoUpload() {
    const uploadArea = $('#logoUploadArea');
    const fileInput = $('#logoInput');
    const previewImg = $('#logoPreviewImg');
    const removeBtn = $('#removeLogoBtn');

    if (!uploadArea || !fileInput) return;

    // Drag & drop
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleLogoFile(file);
      }
    });

    // Click to browse
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (file) {
        handleLogoFile(file);
      }
    });

    // Remove logo
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        previewImg.src = '';
        previewImg.classList.add('hidden');
        removeBtn.classList.add('hidden');
        fileInput.value = '';
        showToast('Logo removed.', 'info');
      });
    }
  }

  function handleLogoFile(file) {
    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      showToast('Logo file must be under 2MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const previewImg = $('#logoPreviewImg');
      const removeBtn = $('#removeLogoBtn');
      if (previewImg) {
        previewImg.src = e.target.result;
        previewImg.classList.remove('hidden');
      }
      if (removeBtn) {
        removeBtn.classList.remove('hidden');
      }
      if (window.lucide) {
        lucide.createIcons({ nodes: [removeBtn] });
      }
      showToast('Logo uploaded successfully!', 'success');
    };
    reader.readAsDataURL(file);
  }

  // =========================================================
  // DARK MODE
  // =========================================================
  function bindDarkMode() {
    const darkModeToggle = $('#dark-mode');
    if (!darkModeToggle) return;

    // Apply initial state
    const isDark = localStorage.getItem('spa-dark-mode') === 'true';
    darkModeToggle.checked = isDark;
    if (isDark) {
      document.body.classList.add('dark-mode');
    }

    darkModeToggle.addEventListener('change', () => {
      const enabled = darkModeToggle.checked;
      document.body.classList.toggle('dark-mode', enabled);
      localStorage.setItem('spa-dark-mode', enabled);

      showToast(enabled ? 'Dark mode enabled.' : 'Light mode enabled.', 'success');
    });
  }

  // =========================================================
  // COMPACT MODE
  // =========================================================
  function bindCompactMode() {
    const compactToggle = $('#compact-mode');
    if (!compactToggle) return;

    const isCompact = localStorage.getItem('spa-compact-mode') === 'true';
    compactToggle.checked = isCompact;
    if (isCompact) {
      document.body.classList.add('compact-mode');
    }

    compactToggle.addEventListener('change', () => {
      const enabled = compactToggle.checked;
      document.body.classList.toggle('compact-mode', enabled);
      localStorage.setItem('spa-compact-mode', enabled);
    });
  }

  // =========================================================
  // DATA ACTIONS
  // =========================================================
  function bindDataActions() {
    const exportDataBtn = $('#exportDataBtn');
    const exportClientsBtn = $('#exportClientsBtn');
    const deleteDataBtn = $('#deleteDataBtn');

    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', () => {
        showToast('Preparing data export... Your download will begin shortly.', 'info');
        // Simulate download delay
        setTimeout(() => {
          const data = {
            business: { name: 'Serenity Spa & Wellness', exportDate: new Date().toISOString() },
            services: [{ id: 1, name: 'Swedish Massage', price: 95 }],
            message: 'This is a demo export. Connect to your backend for real data.'
          };
          downloadJSON(data, 'serenity-spa-data-export.json');
          showToast('Data export downloaded!', 'success');
        }, 1000);
      });
    }

    if (exportClientsBtn) {
      exportClientsBtn.addEventListener('click', () => {
        showToast('Preparing client list export...', 'info');
        setTimeout(() => {
          const csv = 'Name,Email,Phone,Last Visit\nEmily Chen,emily@example.com,(555) 100-0001,2025-01-10\nMarcus Johnson,marcus@example.com,(555) 100-0002,2025-01-08\nSofia Rodriguez,sofia@example.com,(555) 100-0003,2025-01-12';
          downloadCSV(csv, 'serenity-spa-clients.csv');
          showToast('Client list downloaded!', 'success');
        }, 800);
      });
    }

    if (deleteDataBtn) {
      deleteDataBtn.addEventListener('click', () => {
        showModal(
          'Delete All Data',
          'This action is permanent and cannot be undone. All business and client data will be permanently removed. Type DELETE to confirm.',
          () => {
            showToast('Data deletion is disabled in this demo.', 'error');
          },
          'Delete Everything'
        );
      });
    }
  }

  function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // =========================================================
  // THEME PREFERENCES
  // =========================================================
  function applyThemePreferences() {
    // Dark mode is handled in bindDarkMode()
    // Here we can add any additional theme initialization
    const savedFontSize = localStorage.getItem('spa-font-size');
    if (savedFontSize) {
      document.documentElement.style.fontSize = savedFontSize + 'px';
    }
  }

  // =========================================================
  // KEYBOARD NAVIGATION
  // =========================================================
  function bindKeyboardNavigation() {
    // Escape key closes modals and mobile sidebar
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (confirmModal && !confirmModal.hidden) {
          closeModal();
        }
        if (sidebar.classList.contains('open')) {
          closeMobileSidebar();
        }
      }
    });

    // Ctrl/Cmd + S to save current section
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        const activeSection = $('.settings-section.active');
        if (activeSection) {
          const saveBtn = activeSection.querySelector('.form-actions .btn-primary');
          if (saveBtn) saveBtn.click();
        }
      }
    });
  }

  // =========================================================
  // TOAST NOTIFICATIONS
  // =========================================================
  function showToast(message, type = 'success') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'check-circle';
    if (type === 'error') icon = 'alert-circle';
    if (type === 'info') icon = 'info';

    toast.innerHTML = `<i data-lucide="${icon}"></i><span>${escapeHtml(message)}</span>`;

    toastContainer.appendChild(toast);

    if (window.lucide) {
      lucide.createIcons({ nodes: [toast] });
    }

    // Remove toast after animation completes
    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 3000);
  }

  // =========================================================
  // CONFIRMATION MODAL
  // =========================================================
  let modalConfirmCallback = null;

  function showModal(title, message, onConfirm, confirmText = 'Confirm') {
    if (!confirmModal) return;

    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalConfirmBtn.textContent = confirmText;
    modalConfirmCallback = onConfirm;

    confirmModal.hidden = false;

    // Focus trap
    modalCancelBtn.focus();
  }

  function closeModal() {
    if (!confirmModal) return;
    confirmModal.hidden = true;
    modalConfirmCallback = null;
  }

  if (modalCancelBtn) {
    modalCancelBtn.addEventListener('click', closeModal);
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (modalConfirmBtn) {
    modalConfirmBtn.addEventListener('click', () => {
      if (typeof modalConfirmCallback === 'function') {
        modalConfirmCallback();
      }
      closeModal();
    });
  }

  // Close modal on overlay click
  if (confirmModal) {
    confirmModal.addEventListener('click', (e) => {
      if (e.target === confirmModal) {
        closeModal();
      }
    });
  }

  // =========================================================
  // UTILITY FUNCTIONS
  // =========================================================
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

})();
