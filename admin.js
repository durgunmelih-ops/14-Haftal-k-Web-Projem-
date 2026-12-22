const STORAGE_KEY = 'okudugum_kitaplar_db';

// İlk açılışta localStorage boşsa örnek başlangıç verileri
const varsayilanKitaplar = [
    {
        id: 101,
        title: "Hayır Diyebilme Sanatı",
        author: "Müthiş Psikoloji",
        genre: "Psikoloji",
        rating: 4.8,
        image: "images/muthis-psikoloji.jpg",
        summary: "Sınır koyabilme ve sağlıklı iletişim kurma üzerine pratik psikoloji rehberi.",
        note: "İnsanlara hayır derken suçluluk duymamayı öğreten çok akıcı bir kitap."
    },
    {
        id: 102,
        title: "Gazi Mustafa Kemal Atatürk",
        author: "İlber Ortaylı",
        genre: "Tarih",
        rating: 5.0,
        image: "images/ataturk.jpg",
        summary: "Atatürk'ün hayatını, yetiştiği çevreyi ve Cumhuriyet'in kuruluş sürecini anlatan biyografi.",
        note: "Tarihsel belgelerle desteklenmiş başucu niteliğinde bir eser."
    }
];

// Verileri localStorage'dan getir
function getBooks() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(varsayilanKitaplar));
        return varsayilanKitaplar;
    }
    return JSON.parse(data);
}

// Verileri localStorage'a kaydet
function saveBooks(books) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

// 1. Dashboard İstatistiklerini ve Son Eklenenleri Güncelle
function updateDashboard() {
    const books = getBooks();
    
    // Toplam kayıt sayısı
    document.getElementById('totalBooksCount').textContent = books.length;

    // Farklı tür sayısı
    const uniqueGenres = new Set(books.map(b => b.genre));
    document.getElementById('totalGenresCount').textContent = uniqueGenres.size;

    // Ortalama puan
    const avg = books.length > 0
        ? (books.reduce((sum, b) => sum + parseFloat(b.rating), 0) / books.length).toFixed(1)
        : '0.0';
    document.getElementById('avgRatingCount').textContent = avg;

    // Son eklenen kayıtlar (en yeni 3 kayıt)
    const recentList = document.getElementById('recentBooksList');
    recentList.innerHTML = '';
    const recentBooks = [...books].reverse().slice(0, 3);

    if (recentBooks.length === 0) {
        recentList.innerHTML = '<li>Henüz kayıt bulunmuyor.</li>';
        return;
    }

    recentBooks.forEach(book => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span><strong>#${book.id}</strong> - ${book.title} (${book.author})</span>
            <span>${book.genre} | ⭐ ${book.rating}</span>
        `;
        recentList.appendChild(li);
    });
}

// 3. Kayıtları Tabloda Listele (Arama destekli)
function renderTable(searchQuery = '') {
    const books = getBooks();
    const tbody = document.getElementById('booksTableBody');
    tbody.innerHTML = '';

    const filteredBooks = books.filter(book => {
        const q = searchQuery.toLowerCase();
        return (
            book.id.toString().includes(q) ||
            book.title.toLowerCase().includes(q) ||
            book.author.toLowerCase().includes(q) ||
            book.genre.toLowerCase().includes(q)
        );
    });

    if (filteredBooks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Eşleşen kayıt bulunamadı.</td></tr>';
        return;
    }

    filteredBooks.forEach(book => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>#${book.id}</strong></td>
            <td><img src="${book.image}" alt="${book.title}" class="table-thumb" onerror="this.src='https://via.placeholder.com/40x55?text=Kitap'"></td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.genre}</td>
            <td>⭐ ${book.rating}</td>
            <td>
                <button class="btn btn-edit" onclick="editBook(${book.id})">Düzenle</button>
                <button class="btn btn-delete" onclick="deleteBook(${book.id})">Sil</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// 2. & 4. Form Gönderimi (Yeni Kayıt Ekleme & Güncelleme)
document.getElementById('bookForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const idField = document.getElementById('bookId').value;
    const title = document.getElementById('bookTitle').value.trim();
    const author = document.getElementById('bookAuthor').value.trim();
    const genre = document.getElementById('bookGenre').value;
    const rating = document.getElementById('bookRating').value.trim();
    const image = document.getElementById('bookImage').value.trim();
    const summary = document.getElementById('bookSummary').value.trim();
    const note = document.getElementById('bookNote').value.trim();

    // Zorunlu alan kontrolü
    if (!title || !author || !genre || !rating || !image || !summary || !note) {
        alert('Lütfen tüm zorunlu (*) alanları eksiksiz doldurunuz!');
        return;
    }

    const numericRating = parseFloat(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
        alert('Puan 1 ile 5 arasında geçerli bir sayı olmalıdır!');
        return;
    }

    let books = getBooks();

    if (idField) {
        // Güncelleme (Update)
        const targetId = parseInt(idField);
        books = books.map(book => {
            if (book.id === targetId) {
                return {
                    id: targetId,
                    title,
                    author,
                    genre,
                    rating: numericRating,
                    image,
                    summary,
                    note
                };
            }
            return book;
        });
        alert('Kitap bilgileri başarıyla güncellendi!');
    } else {
        // Yeni Kayıt (Create) - Benzersiz ID üretimi
        const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 101;
        const newBook = {
            id: newId,
            title,
            author,
            genre,
            rating: numericRating,
            image,
            summary,
            note
        };
        books.push(newBook);
        alert('Yeni kitap başarıyla eklendi!');
    }

    saveBooks(books);
    resetForm();
    refreshUI();
});

// 4. Düzenle Butonu İşlevi (Mevcut bilgileri forma aktarır)
window.editBook = function (id) {
    const books = getBooks();
    const book = books.find(b => b.id === id);
    if (!book) return;

    document.getElementById('bookId').value = book.id;
    document.getElementById('bookTitle').value = book.title;
    document.getElementById('bookAuthor').value = book.author;
    document.getElementById('bookGenre').value = book.genre;
    document.getElementById('bookRating').value = book.rating;
    document.getElementById('bookImage').value = book.image;
    document.getElementById('bookSummary').value = book.summary;
    document.getElementById('bookNote').value = book.note;

    document.getElementById('formTitle').textContent = `Kitap Düzenle (#${book.id})`;
    document.getElementById('saveBtn').textContent = 'Değişiklikleri Güncelle';
    document.getElementById('cancelEditBtn').style.display = 'inline-block';

    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
};

// Düzenlemeyi İptal Et
document.getElementById('cancelEditBtn').addEventListener('click', resetForm);

function resetForm() {
    document.getElementById('bookForm').reset();
    document.getElementById('bookId').value = '';
    document.getElementById('formTitle').textContent = 'Yeni Kitap Ekle';
    document.getElementById('saveBtn').textContent = 'Kaydet';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

// 5. Silme İşlevi (Kullanıcı onaylı)
window.deleteBook = function (id) {
    const confirmed = confirm(`#${id} numaralı kitabı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`);
    if (!confirmed) return;

    let books = getBooks();
    books = books.filter(book => book.id !== id);
    saveBooks(books);

    // Eğer silinen kayıt o an düzenleniyorsa formu sıfırla
    if (document.getElementById('bookId').value == id) {
        resetForm();
    }

    refreshUI();
};

// Tablo içi canlı arama
document.getElementById('adminSearchInput').addEventListener('input', function (e) {
    renderTable(e.target.value);
});

// Sol menü aktiflik geçişi
document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', function () {
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        this.classList.add('active');
    });
});

function refreshUI() {
    const currentSearch = document.getElementById('adminSearchInput').value;
    updateDashboard();
    renderTable(currentSearch);
}

// Sayfa ilk açıldığında arayüzü yükle
document.addEventListener('DOMContentLoaded', refreshUI);
