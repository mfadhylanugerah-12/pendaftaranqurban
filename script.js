// ============================================
// NAVIGATION & PAGE MANAGEMENT
// ============================================

function goToPage(pageNumber) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    const targetPage = document.getElementById(`page${pageNumber}`);
    if (targetPage) {
        targetPage.classList.add('active');
        window.scrollTo(0, 0);
    }
}

// ============================================
// AKAD AGREEMENT (Halaman 2)
// ============================================

const agreeCheckbox = document.getElementById('agreeCheckbox');
const btnDaftar = document.getElementById('btnDaftar');

if (agreeCheckbox && btnDaftar) {
    agreeCheckbox.addEventListener('change', function() {
        btnDaftar.disabled = !this.checked;
    });
}

function checkAgreement() {
    if (agreeCheckbox && agreeCheckbox.checked) {
        goToPage(3);
    }
}

// ============================================
// PAYMENT METHOD SELECTION (Halaman 3)
// ============================================

const paymentQris = document.getElementById('paymentQris');
const paymentCash = document.getElementById('paymentCash');
const qrisSection = document.getElementById('qrisSection');
const cashInfo = document.getElementById('cashInfo');

if (paymentQris) {
    paymentQris.addEventListener('change', function() {
        if (this.checked) {
            qrisSection.style.display = 'block';
            cashInfo.style.display = 'none';
        }
    });
}

if (paymentCash) {
    paymentCash.addEventListener('change', function() {
        if (this.checked) {
            qrisSection.style.display = 'none';
            cashInfo.style.display = 'block';
        }
    });
}

// ============================================
// FORM VALIDATION
// ============================================

function validateForm() {
    const nama = document.getElementById('nama').value.trim();
    const alamat = document.getElementById('alamat').value.trim();
    const nohp = document.getElementById('nohp').value.trim();
    const paymentMethod = document.querySelector('input[name="payment"]:checked');

    if (nama === '') {
        alert('⚠️ Nama lengkap wajib diisi!');
        document.getElementById('nama').focus();
        return false;
    }
    if (alamat === '') {
        alert('⚠️ Alamat wajib diisi!');
        document.getElementById('alamat').focus();
        return false;
    }
    if (nohp === '') {
        alert('⚠️ Nomor HP wajib diisi!');
        document.getElementById('nohp').focus();
        return false;
    }
    const phoneRegex = /^(08|628|\+628)[0-9]{8,11}$/;
    if (!phoneRegex.test(nohp)) {
        alert('⚠️ Format nomor HP tidak valid! Gunakan format: 08xxxxxxxxxx');
        document.getElementById('nohp').focus();
        return false;
    }
    if (!paymentMethod) {
        alert('⚠️ Silakan pilih metode pembayaran!');
        return false;
    }
    return true;
}

// ============================================
// MODAL CONFIRMATION
// ============================================

const modal = document.getElementById('confirmModal');

function confirmSubmit() {
    if (!validateForm()) return;
    modal.style.display = 'block';
}

function closeModal() {
    modal.style.display = 'none';
}

window.onclick = function(event) {
    if (event.target === modal) closeModal();
}

// ============================================
// FORM SUBMISSION & DATA STORAGE
// ============================================

function submitForm() {
    closeModal();
    const nama = document.getElementById('nama').value.trim();
    const alamat = document.getElementById('alamat').value.trim();
    const nohp = document.getElementById('nohp').value.trim();
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    const pendaftarData = {
        id: generateID(),
        timestamp: new Date().toISOString(),
        tanggal: new Date().toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }),
        nama, alamat, nohp,
        metodePembayaran: paymentMethod,
        status: paymentMethod === 'qris' ? 'Menunggu Verifikasi QRIS' : 'Menunggu Pembayaran Cash'
    };

    saveToLocalStorage(pendaftarData);
    updateSuccessPage(paymentMethod);
    goToPage(4);
    document.getElementById('formQurban').reset();
    qrisSection.style.display = 'none';
    cashInfo.style.display = 'none';
}

function generateID() {
    return `QRB${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function saveToLocalStorage(data) {
    let qurbanData = localStorage.getItem('qurbanData');
    let dataArray = qurbanData ? JSON.parse(qurbanData) : [];
    dataArray.push(data);
    localStorage.setItem('qurbanData', JSON.stringify(dataArray));
    console.log('✅ Data berhasil disimpan!', data);
}

function updateSuccessPage(paymentMethod) {
    const paymentStatus = document.getElementById('paymentStatus');
    const cashStep = document.getElementById('cashStep');
    if (paymentMethod === 'qris') {
        paymentStatus.innerHTML = '💳 Metode Pembayaran: <strong>QRIS</strong> (Menunggu verifikasi)';
        cashStep.style.display = 'none';
    } else {
        paymentStatus.innerHTML = '💵 Metode Pembayaran: <strong>Cash/Tunai</strong>';
        cashStep.style.display = 'list-item';
    }
}

// Admin tools (tetap sama)
function lihatSemuaPendaftar() {
    const data = localStorage.getItem('qurbanData');
    if (data) {
        const arr = JSON.parse(data);
        console.table(arr);
        return arr;
    } else {
        console.log('Belum ada data.');
        return [];
    }
}
function exportDataJSON() {
    const data = localStorage.getItem('qurbanData');
    if (data) {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `data-qurban-${new Date().getTime()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } else console.log('Tidak ada data.');
}
function hapusSemuaData() {
    if (confirm('Hapus semua data?')) {
        localStorage.removeItem('qurbanData');
        console.log('Data dihapus.');
    }
}