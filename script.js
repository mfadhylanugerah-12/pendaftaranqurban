// ============================================
// NAVIGATION & PAGE MANAGEMENT
// ============================================

function goToPage(pageNumber) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // Show selected page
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

    // Validasi nama
    if (nama === '') {
        alert('⚠️ Nama lengkap wajib diisi!');
        document.getElementById('nama').focus();
        return false;
    }

    // Validasi alamat
    if (alamat === '') {
        alert('⚠️ Alamat wajib diisi!');
        document.getElementById('alamat').focus();
        return false;
    }

    // Validasi nomor HP
    if (nohp === '') {
        alert('⚠️ Nomor HP wajib diisi!');
        document.getElementById('nohp').focus();
        return false;
    }

    // Validasi format nomor HP (Indonesia)
    const phoneRegex = /^(08|628|\+628)[0-9]{8,11}$/;
    if (!phoneRegex.test(nohp)) {
        alert('⚠️ Format nomor HP tidak valid! Gunakan format: 08xxxxxxxxxx');
        document.getElementById('nohp').focus();
        return false;
    }

    // Validasi metode pembayaran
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
    // Validasi form dulu
    if (!validateForm()) {
        return;
    }

    // Tampilkan modal konfirmasi
    modal.style.display = 'block';
}

function closeModal() {
    modal.style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target === modal) {
        closeModal();
    }
}

// ============================================
// FORM SUBMISSION & DATA STORAGE
// ============================================

function submitForm() {
    closeModal();

    // Ambil data dari form
    const nama = document.getElementById('nama').value.trim();
    const alamat = document.getElementById('alamat').value.trim();
    const nohp = document.getElementById('nohp').value.trim();
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    // Buat object data pendaftar
    const pendaftarData = {
        id: generateID(),
        timestamp: new Date().toISOString(),
        tanggal: new Date().toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        nama: nama,
        alamat: alamat,
        nohp: nohp,
        metodePembayaran: paymentMethod,
        status: paymentMethod === 'qris' ? 'Menunggu Verifikasi QRIS' : 'Menunggu Pembayaran Cash'
    };

    // Simpan ke localStorage
    saveToLocalStorage(pendaftarData);

    // Update halaman sukses
    updateSuccessPage(paymentMethod);

    // Pindah ke halaman sukses
    goToPage(4);

    // Reset form
    document.getElementById('formQurban').reset();
    qrisSection.style.display = 'none';
    cashInfo.style.display = 'none';
}

// ============================================
// GENERATE UNIQUE ID
// ============================================

function generateID() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `QRB${timestamp}${random}`;
}

// ============================================
// LOCAL STORAGE MANAGEMENT
// ============================================

function saveToLocalStorage(data) {
    // Ambil data existing (jika ada)
    let qurbanData = localStorage.getItem('qurbanData');
    let dataArray = qurbanData ? JSON.parse(qurbanData) : [];

    // Tambahkan data baru
    dataArray.push(data);

    // Simpan kembali ke localStorage
    localStorage.setItem('qurbanData', JSON.stringify(dataArray));

    console.log('✅ Data berhasil disimpan!');
    console.log('Data Pendaftar:', data);
    console.log('Total Pendaftar:', dataArray.length);
}

// ============================================
// UPDATE SUCCESS PAGE
// ============================================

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

// ============================================
// UTILITY FUNCTIONS FOR ADMIN
// ============================================

// Function untuk melihat semua data pendaftar (via console)
function lihatSemuaPendaftar() {
    const data = localStorage.getItem('qurbanData');
    if (data) {
        const dataArray = JSON.parse(data);
        console.log('📋 DATA PENDAFTAR QURBAN');
        console.log('========================');
        console.table(dataArray);
        console.log(`Total Pendaftar: ${dataArray.length}`);
        return dataArray;
    } else {
        console.log('Belum ada data pendaftar.');
        return [];
    }
}

// Function untuk export data ke JSON (via console)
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
        console.log('✅ Data berhasil diexport!');
    } else {
        console.log('Belum ada data untuk diexport.');
    }
}

// Function untuk menghapus semua data (via console - HATI-HATI!)
function hapusSemuaData() {
    if (confirm('⚠️ PERHATIAN! Apakah Anda yakin ingin menghapus SEMUA data pendaftar?')) {
        localStorage.removeItem('qurbanData');
        console.log('🗑️ Semua data telah dihapus!');
    }
}

// ============================================
// CONSOLE INFO
// ============================================

console.log('%c🕌 Sistem Pendaftaran Qurban - Masjid Nurul Kautsar', 'color: #10b981; font-size: 16px; font-weight: bold;');
console.log('%cFungsi Admin yang Tersedia:', 'color: #059669; font-size: 14px; font-weight: bold;');
console.log('%c- lihatSemuaPendaftar() : Melihat semua data pendaftar', 'color: #334155;');
console.log('%c- exportDataJSON() : Export data ke file JSON', 'color: #334155;');
console.log('%c- hapusSemuaData() : Menghapus semua data (HATI-HATI!)', 'color: #334155;');
console.log('%cCara Cepat Lihat Data:', 'color: #059669; font-size: 14px; font-weight: bold;');
console.log('%cJSON.parse(localStorage.getItem("qurbanData"))', 'color: #334155; background: #f0fdf4; padding: 5px;');