// Configuration
const ADMIN_CREDENTIALS = [
    { username:'pivot96', password:'123RJP' },
    { username:'idiot', password:'RJP142103' }
];

const VALID_CODES = [
    'NSS001', 'NSS002', 'NSS003', 'NSS004', 'NSS005',
    'NSS006', 'NSS007', 'NSS008', 'NSS009', 'NSS010','NSS011', 'NSS012', 'NSS013', 'NSS014', 'NSS015', 'NSS016',
    'NSS017', 'NSS018', 'NSS019', 'NSS020', 'NSS021','NSS022', 'NSS023', 'NSS024', 'NSS025', 'NSS026','SJ2021','NR3114','HP1803'
];

const BASE_FEE = 4500;

// Google Sheets Configuration
const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbwnQ-NjSJUYMR9khvaXl5WCYqBeHbQDZL8NnHjWJYw-RY4HGT1ZcvP2Q-GzivkpSQp9/exec';

// Check if user is on success page and populate details
if (window.location.pathname.includes('success.html')) {
    const regData = JSON.parse(sessionStorage.getItem('registrationData') || '{}');
    if (regData.name) {
        document.getElementById('regName').textContent = regData.name;
        document.getElementById('regNumber').textContent = regData.regNumber;
        document.getElementById('regDept').textContent = regData.department;
        document.getElementById('regFee').textContent = '₹' + regData.totalFee;
        
        // Display trip registration number if available
        if (regData.tripRegNumber) {
            const tripRegEl = document.getElementById('tripRegNumber');
            if (tripRegEl) {
                tripRegEl.textContent = regData.tripRegNumber;
            }
        }
    }
    sessionStorage.removeItem('registrationData');
}

// Registration Form Handler
if (document.getElementById('registrationForm')) {
    const form = document.getElementById('registrationForm');
    const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
    const onlineSection = document.getElementById('onlinePaymentSection');
    const cashSection = document.getElementById('cashPaymentSection');
    const submitBtn = document.getElementById('submitBtn');
    const screenshotInput = document.getElementById('screenshot');
    const codeInput = document.getElementById('verificationCode');

    // Update fee display
    function updateFee() {
        document.getElementById('totalFee').textContent = '₹' + BASE_FEE;
    }

    // Toggle payment sections
    function togglePaymentSections() {
        const method = document.querySelector('input[name="paymentMethod"]:checked')?.value;
        
        if (method === 'online') {
            onlineSection.style.display = 'block';
            cashSection.style.display = 'none';
            checkSubmitButton();
        } else if (method === 'cash') {
            onlineSection.style.display = 'none';
            cashSection.style.display = 'block';
            checkSubmitButton();
        }
    }

    // Check if submit button should be enabled
    function checkSubmitButton() {
        const method = document.querySelector('input[name="paymentMethod"]:checked')?.value;
        
        if (method === 'online') {
            submitBtn.disabled = !screenshotInput.files.length;
        } else if (method === 'cash') {
            submitBtn.disabled = !codeInput.value.trim();
        }
    }

    // Event listeners
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', togglePaymentSections);
    });

    if (screenshotInput) {
        screenshotInput.addEventListener('change', checkSubmitButton);
    }

    if (codeInput) {
        codeInput.addEventListener('input', checkSubmitButton);
    }

    // Form validation
    function validateForm() {
        let isValid = true;
        
        // Name validation
        const name = document.getElementById('name').value.trim();
        if (name.length < 3) {
            showError('nameError');
            isValid = false;
        }

        // Email validation
        const email = document.getElementById('email').value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            showError('emailError');
            isValid = false;
        }

        // Mobile validation
        const mobile = document.getElementById('mobile').value.trim();
        if (!/^\d{10}$/.test(mobile)) {
            showError('mobileError');
            isValid = false;
        }

        // Parent mobile validation
        const parentMobile = document.getElementById('parentMobile').value.trim();
        if (!/^\d{10}$/.test(parentMobile)) {
            showError('parentMobileError');
            isValid = false;
        }

        // Registration number
        const regNumber = document.getElementById('regNumber').value.trim();
        if (regNumber.length < 5) {
            showError('regNumberError');
            isValid = false;
        }

        // Department
        const department = document.getElementById('department').value;
        if (!department) {
            showError('departmentError');
            isValid = false;
        }

        // Year
        const year = document.getElementById('year').value;
        if (!year) {
            showError('yearError');
            isValid = false;
        }

        // Section
        const section = document.getElementById('section').value;
        if (!section) {
            showError('sectionError');
            isValid = false;
        }

        // Payment method validation
        const method = document.querySelector('input[name="paymentMethod"]:checked')?.value;
        
        if (method === 'online') {
            if (!screenshotInput.files.length) {
                showError('screenshotError');
                isValid = false;
            }
        } else if (method === 'cash') {
            const code = codeInput.value.trim();
            if (!VALID_CODES.includes(code)) {
                showError('codeError');
                document.getElementById('codeError').textContent = 'Invalid verification code';
                isValid = false;
            }
        }

        return isValid;
    }

    function showError(errorId) {
        const errorEl = document.getElementById(errorId);
        if (errorEl) {
            errorEl.classList.add('show');
            const input = errorEl.previousElementSibling;
            if (input) input.classList.add('error');
        }
    }

    function hideErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.classList.remove('show');
        });
        document.querySelectorAll('input, select').forEach(el => {
            el.classList.remove('error');
        });
    }

    // Convert file to base64
    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(file);
        });
    }

    // Form submit - FIXED VERSION
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        hideErrors();

        if (!validateForm()) {
            return;
        }

        // Prevent double submission
        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Processing...';

        try {
            // Collect form data
            const raftingInterest = document.querySelector('input[name="rafting"]:checked')?.value || 'no';
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

            const formData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                mobile: document.getElementById('mobile').value.trim(),
                parentMobile: document.getElementById('parentMobile').value.trim(),
                regNumber: document.getElementById('regNumber').value.trim(),
                department: document.getElementById('department').value,
                year: document.getElementById('year').value,
                section: document.getElementById('section').value,
                raftingInterest: raftingInterest,
                paymentMethod: paymentMethod,
                totalFee: BASE_FEE,
                timestamp: new Date().toISOString()
            };

            // Convert screenshot to base64 if online payment
            if (paymentMethod === 'online' && screenshotInput.files.length > 0) {
                console.log('Converting screenshot to base64...');
                const screenshotFile = screenshotInput.files[0];
                
                // Check file size (max 5MB)
                if (screenshotFile.size > 5 * 1024 * 1024) {
                    throw new Error('Screenshot file is too large. Please use a file smaller than 5MB.');
                }
                
                // Check file type
                if (!screenshotFile.type.startsWith('image/')) {
                    throw new Error('Please upload a valid image file.');
                }
                
                formData.screenshot = await fileToBase64(screenshotFile);
                console.log('Screenshot converted, size:', formData.screenshot.length, 'characters');
            } else if (paymentMethod === 'cash') {
                formData.verificationCode = codeInput.value.trim();
            }

            // Save to localStorage (backup)
            const registrations = JSON.parse(localStorage.getItem('registrations') || '[]');
            registrations.push(formData);
            localStorage.setItem('registrations', JSON.stringify(registrations));
            console.log('Saved to localStorage');

            // ===== FIXED: Send to Google Sheets using fetch with JSON =====
            console.log('Sending data to Google Sheets...');
            
            try {
                // Send as JSON POST request
                const response = await fetch(SHEETS_URL, {
                    method: 'POST',
                    mode: 'no-cors', // Important for Apps Script
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                console.log('Data sent to Google Sheets successfully');
                
                // Note: With no-cors mode, we can't read the response
                // But the data will be saved if the script is working
                
            } catch (fetchError) {
                console.error('Error sending to Google Sheets:', fetchError);
                // Continue anyway - data is saved in localStorage
            }

            // Store for success page
            sessionStorage.setItem('registrationData', JSON.stringify(formData));

            // Wait a moment then redirect
            setTimeout(() => {
                window.location.href = 'success.html';
            }, 1000);

        } catch (error) {
            console.error('Error during registration:', error);
            
            // Re-enable button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            
            alert('Error: ' + error.message + '\n\nYour data has been saved locally. Please contact the administrator.');
        }
    });

    // Initialize
    updateFee();
}

// Admin Login Handler
if (document.getElementById('adminLoginForm')) {
    const loginForm = document.getElementById('adminLoginForm');
    const loginError = document.getElementById('loginError');
    
    loginError.style.display = 'none';

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        const validUser = ADMIN_CREDENTIALS.find(
            cred => cred.username === username && cred.password === password
        );

        if (validUser) {
            sessionStorage.setItem('adminLoggedIn', 'true');
            sessionStorage.setItem('adminUser', username);
            window.location.href = 'admindashboard.html';
        } else {
            loginError.style.display = 'block';
            document.getElementById('username').classList.add('error');
            document.getElementById('password').classList.add('error');
        }
    });
}

// Admin Dashboard
if (window.location.pathname.includes('admindashboard.html')) {
    // Check if logged in
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        window.location.href = 'admin-login.html';
    }

    // Logout handler
    document.getElementById('logoutBtn')?.addEventListener('click', function() {
        sessionStorage.removeItem('adminLoggedIn');
        sessionStorage.removeItem('adminUser');
        window.location.href = 'admin-login.html';
    });

    // Load registrations
    function loadDashboard() {
        const registrations = JSON.parse(localStorage.getItem('registrations') || '[]');
        
        // Calculate statistics
        const totalReg = registrations.length;
        const raftingInterested = registrations.filter(r => r.raftingInterest === 'yes').length;
        const onlinePayments = registrations.filter(r => r.paymentMethod === 'online').length;
        const cashPayments = registrations.filter(r => r.paymentMethod === 'cash').length;
        const totalRevenue = registrations.reduce((sum, r) => sum + r.totalFee, 0);

        // Update stats
        document.getElementById('totalRegistrations').textContent = totalReg;
        document.getElementById('raftingCount').textContent = raftingInterested;
        document.getElementById('onlinePayments').textContent = onlinePayments;
        document.getElementById('cashPayments').textContent = cashPayments;
        document.getElementById('totalRevenue').textContent = '₹' + totalRevenue.toLocaleString();

        // Populate table
        const tbody = document.getElementById('registrationsBody');
        if (registrations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="13" style="text-align: center; padding: 2rem; color: var(--text-secondary);">No registrations yet</td></tr>';
            return;
        }

        tbody.innerHTML = registrations.map((reg, index) => {
            const date = new Date(reg.timestamp);
            const raftingText = reg.raftingInterest === 'yes' ? 'Interested' : 'Not Interested';
            
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${reg.name}</td>
                    <td>${reg.email}</td>
                    <td>${reg.mobile}</td>
                    <td>${reg.parentMobile}</td>
                    <td>${reg.regNumber}</td>
                    <td>${reg.department}</td>
                    <td>${reg.year}</td>
                    <td>${reg.section}</td>
                    <td>${raftingText}</td>
                    <td>${reg.paymentMethod === 'online' ? 'Online' : 'Cash'}</td>
                    <td>₹${reg.totalFee}</td>
                    <td>${date.toLocaleString()}</td>
                </tr>
            `;
        }).join('');
    }

    // Export to Excel (CSV)
    document.getElementById('exportBtn')?.addEventListener('click', function() {
        const registrations = JSON.parse(localStorage.getItem('registrations') || '[]');
        
        if (registrations.length === 0) {
            alert('No registrations to export');
            return;
        }

        const headers = ['S.No', 'Name', 'Email', 'Mobile', 'Parent Mobile', 'Reg Number', 'Department', 'Year', 'Section', 'Rafting Interest', 'Payment Method', 'Total Fee', 'Registration Time'];
        
        const csvContent = [
            headers.join(','),
            ...registrations.map((reg, index) => {
                const date = new Date(reg.timestamp).toLocaleString();
                const raftingText = reg.raftingInterest === 'yes' ? 'Interested' : 'Not Interested';
                return [
                    index + 1,
                    reg.name,
                    reg.email,
                    reg.mobile,
                    reg.parentMobile,
                    reg.regNumber,
                    reg.department,
                    reg.year,
                    reg.section,
                    raftingText,
                    reg.paymentMethod,
                    reg.totalFee,
                    date
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'nss_dandeli_registrations.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    });

    loadDashboard();
}

// Scanner toggle function
function showScanner(scannerNumber, btn) {
    // Hide all scanners
    document.getElementById('scanner1').style.display = 'none';
    document.getElementById('scanner2').style.display = 'none';

    // Reset buttons
    document.querySelectorAll('.scanner-btn').forEach(b => {
        b.classList.remove('active');
        b.style.background = 'white';
        b.style.color = 'var(--primary-color)';
    });

    // Show selected scanner
    document.getElementById('scanner' + scannerNumber).style.display = 'block';

    // Activate clicked button
    if (btn) {
        btn.classList.add('active');
        btn.style.background = 'var(--primary-color)';
        btn.style.color = 'white';
    }
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});