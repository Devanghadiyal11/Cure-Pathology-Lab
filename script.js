// ── EMAILJS CONFIGURATION ──
const EMAILJS_SERVICE_ID = 'service_nf58qp9';
const EMAILJS_TEMPLATE_ID = 'template_u3o6cw6';          // Paste your EmailJS Template ID
const EMAILJS_PUBLIC_KEY = 'fMPAf_sqkq1pbT92L';            // Paste your EmailJS Public Key
const RECEIVER_EMAIL = 'devanghadiyal1012@gmail.com';   // Change to 'curepathology.amd@gmail.com' when live

if (window.emailjs && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

function toggleNav() {
    const nav = document.getElementById('navLinks');
    const btn = document.getElementById('hamburger');
    nav.classList.toggle('open');
    btn.classList.toggle('open');
}

function closeNav() {
    document.getElementById('navLinks').classList.remove('open');
    document.getElementById('hamburger').classList.remove('open');
}

document.addEventListener('click', function (e) {
    const nav = document.getElementById('navLinks');
    const btn = document.getElementById('hamburger');
    if (!nav.contains(e.target) && !btn.contains(e.target)) closeNav();
});

// Set minimum selectable date to today
const dateInput = document.getElementById('preferredDate');
if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
}

// Show/hide Home Address field based on inquiry type
function toggleAddressField() {
    const type = document.getElementById('inquiryType').value;
    const addrGroup = document.getElementById('addressGroup');
    addrGroup.style.display = (type === 'Lab Visit Appointment') ? 'none' : 'flex';
}

// Quick-add test pills into message box
function toggleTestPill(btn, testName) {
    const msgBox = document.getElementById('patientMessage');
    btn.classList.toggle('active');
    let items = msgBox.value.split(',').map(s => s.trim()).filter(Boolean);

    if (btn.classList.contains('active')) {
        if (!items.includes(testName)) items.push(testName);
    } else {
        items = items.filter(item => item !== testName);
    }
    msgBox.value = items.join(', ');
}

// Pre-fill form when user clicks "Book / Inquire" on a Package Card
function bookPackage(packageName) {
    const inquirySection = document.getElementById('inquiry');
    const typeSelect = document.getElementById('inquiryType');
    const msgBox = document.getElementById('patientMessage');

    typeSelect.value = 'Health Package Inquiry';
    toggleAddressField();

    if (!msgBox.value.includes(packageName)) {
        msgBox.value = msgBox.value
            ? packageName + ', ' + msgBox.value
            : 'I would like to book / know the price for: ' + packageName;
    }

    inquirySection.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('patientName').focus(), 500);
}

// Validate essential fields
function validateFormFields() {
    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    const message = document.getElementById('patientMessage').value.trim();
    const digitsOnly = phone.replace(/\D/g, '');
    const formStatus = document.getElementById('formStatus');

    if (!name) {
        formStatus.className = 'form-status error';
        formStatus.textContent = '⚠️ Please enter the patient\'s full name.';
        document.getElementById('patientName').focus();
        return false;
    }
    if (digitsOnly.length < 10) {
        formStatus.className = 'form-status error';
        formStatus.textContent = '⚠️ Please enter a valid 10-digit phone or WhatsApp number.';
        document.getElementById('patientPhone').focus();
        return false;
    }
    if (!message) {
        formStatus.className = 'form-status error';
        formStatus.textContent = '⚠️ Please select or type the tests needed or your question.';
        document.getElementById('patientMessage').focus();
        return false;
    }
    return true;
}

// Option A: Send directly to Gmail via EmailJS
const inquiryForm = document.getElementById('inquiryForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');

inquiryForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    formStatus.className = 'form-status';
    formStatus.textContent = '';

    if (!validateFormFields()) return;

    if (!window.emailjs) {
        formStatus.className = 'form-status error';
        formStatus.textContent = '⚠️ EmailJS script was blocked by browser/ad-blocker. Please disable ad-blocker or use WhatsApp.';
        return;
    }

    if (EMAILJS_TEMPLATE_ID === 'YOUR_TEMPLATE_ID' || EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
        formStatus.className = 'form-status error';
        formStatus.textContent = '⚠️ Please paste your real EMAILJS_TEMPLATE_ID and EMAILJS_PUBLIC_KEY in the script.';
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending Inquiry...';

    const patientName = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    let whatsappDigits = phone.replace(/\D/g, '');
    if (whatsappDigits.length === 10) whatsappDigits = '91' + whatsappDigits;

    const email = document.getElementById('patientEmail').value.trim() || RECEIVER_EMAIL;
    const inquiryType = document.getElementById('inquiryType').value;
    const preferredDate = document.getElementById('preferredDate').value || 'Not specified';
    const preferredTime = document.getElementById('preferredTime').value;
    const homeAddress = (inquiryType === 'Lab Visit Appointment')
        ? 'Lab Visit (N/A)'
        : (document.getElementById('patientAddress').value.trim() || 'Not provided');
    const message = document.getElementById('patientMessage').value.trim();
    const submittedTime = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    const templateParams = {
        to_email: RECEIVER_EMAIL.trim(),
        Patient_Name: patientName,
        name: patientName,
        from_name: `${patientName} – Cure Pathology Lab`,
        subject: `New Patient Inquiry: ${patientName} – Cure Pathology Lab`,
        Phone_Number: phone,
        whatsapp_phone: whatsappDigits,
        email: email,
        Inquiry_Type: inquiryType,
        Preferred_Date: preferredDate,
        Preferred_Time_Slot: preferredTime,
        Home_Address: homeAddress,
        Tests_and_Message: message,
        message: message,
        time: submittedTime
    };

    try {
        await emailjs.send(
            EMAILJS_SERVICE_ID.trim(),
            EMAILJS_TEMPLATE_ID.trim(),
            templateParams,
            { publicKey: EMAILJS_PUBLIC_KEY.trim() }
        );

        formStatus.className = 'form-status success';
        formStatus.textContent = '✓ Inquiry sent successfully! Our Cure Pathology Lab team will call or WhatsApp you shortly to confirm.';
        inquiryForm.reset();
        document.querySelectorAll('.test-pill.active').forEach(p => p.classList.remove('active'));
        toggleAddressField();
    } catch (err) {
        console.error('EmailJS Error:', err);
        const exactReason = typeof err === 'string'
            ? err
            : (err && (err.text || err.message)) || 'Unknown EmailJS error';
        formStatus.className = 'form-status error';
        formStatus.textContent = `Could not send via email (${exactReason}). Please tap "Send on WhatsApp" or call +91 97264 22403.`;
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '✉️ Send Inquiry to Lab';
    }
});

// Option B: Instant WhatsApp Pre-fill
function sendViaWhatsApp() {
    formStatus.className = 'form-status';
    formStatus.textContent = '';

    if (!validateFormFields()) return;

    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    const type = document.getElementById('inquiryType').value;
    const date = document.getElementById('preferredDate').value || 'Not specified';
    const slot = document.getElementById('preferredTime').value;
    const address = document.getElementById('patientAddress').value.trim();
    const message = document.getElementById('patientMessage').value.trim();

    let text = `*New Inquiry – Cure Pathology Lab*\n` +
        `*Name:* ${name}\n` +
        `*Phone:* ${phone}\n` +
        `*Type:* ${type}\n` +
        `*Preferred Date:* ${date}\n` +
        `*Time Slot:* ${slot}\n`;

    if (address && type !== 'Lab Visit Appointment') {
        text += `*Address:* ${address}\n`;
    }
    text += `*Tests / Message:* ${message}`;

    const whatsappUrl = `https://wa.me/919726422403?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
}
