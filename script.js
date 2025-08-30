// Library Management System JavaScript

class LibraryManager {
    constructor() {
        this.books = JSON.parse(localStorage.getItem('libraryBooks')) || [];
        this.currentFilter = 'all';
        this.searchResults = [];
        this.isSearchMode = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateStats();
        this.displayBooks();
        this.loadSampleData();
    }

    setupEventListeners() {
        // Add book form submission
        document.getElementById('addBookForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addBook();
        });

        // Search form submission
        document.getElementById('searchForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.searchBooks();
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Close modals with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    loadSampleData() {
        if (this.books.length === 0) {
            const sampleBooks = [
                {
                    id: this.generateId(),
                    title: "The Great Gatsby",
                    author: "F. Scott Fitzgerald",
                    isbn: "978-0743273565",
                    genre: "Fiction",
                    year: 1925,
                    pages: 180,
                    status: "available",
                    addedDate: new Date().toISOString(),
                    borrowedDate: null,
                    borrower: null
                },
                {
                    id: this.generateId(),
                    title: "To Kill a Mockingbird",
                    author: "Harper Lee",
                    isbn: "978-0446310789",
                    genre: "Fiction",
                    year: 1960,
                    pages: 281,
                    status: "available",
                    addedDate: new Date().toISOString(),
                    borrowedDate: null,
                    borrower: null
                },
                {
                    id: this.generateId(),
                    title: "1984",
                    author: "George Orwell",
                    isbn: "978-0451524935",
                    genre: "Science Fiction",
                    year: 1949,
                    pages: 328,
                    status: "borrowed",
                    addedDate: new Date().toISOString(),
                    borrowedDate: new Date().toISOString(),
                    borrower: "John Doe"
                },
                {
                    id: this.generateId(),
                    title: "The Hobbit",
                    author: "J.R.R. Tolkien",
                    isbn: "978-0547928241",
                    genre: "Fantasy",
                    year: 1937,
                    pages: 366,
                    status: "available",
                    addedDate: new Date().toISOString(),
                    borrowedDate: null,
                    borrower: null
                }
            ];
            
            this.books = sampleBooks;
            this.saveToLocalStorage();
            this.updateStats();
            this.displayBooks();
        }
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    addBook() {
        const formData = new FormData(document.getElementById('addBookForm'));
        const bookData = {
            id: this.generateId(),
            title: formData.get('title'),
            author: formData.get('author'),
            isbn: formData.get('isbn') || 'N/A',
            genre: formData.get('genre') || 'Other',
            year: formData.get('year') || null,
            pages: formData.get('pages') || null,
            status: 'available',
            addedDate: new Date().toISOString(),
            borrowedDate: null,
            borrower: null
        };

        this.books.push(bookData);
        this.saveToLocalStorage();
        this.updateStats();
        this.displayBooks();
        
        // Close modal and show success message
        closeModal('addBookModal');
        document.getElementById('addBookForm').reset();
        this.showMessage('Book added successfully!', 'success');
    }

    searchBooks() {
        const query = document.getElementById('searchQuery').value.toLowerCase();
        const genre = document.getElementById('searchGenre').value;
        
        this.searchResults = this.books.filter(book => {
            const matchesQuery = !query || 
                book.title.toLowerCase().includes(query) ||
                book.author.toLowerCase().includes(query) ||
                book.isbn.toLowerCase().includes(query);
            
            const matchesGenre = !genre || book.genre === genre;
            
            return matchesQuery && matchesGenre;
        });

        this.isSearchMode = true;
        this.displayBooks();
        closeModal('searchModal');
        
        const message = this.searchResults.length > 0 
            ? `Found ${this.searchResults.length} book(s)` 
            : 'No books found matching your criteria';
        this.showMessage(message, 'info');
    }

    filterBooks(filter) {
        this.currentFilter = filter;
        this.isSearchMode = false;
        this.updateActiveFilterButtons();
        this.displayBooks();
    }

    updateActiveFilterButtons() {
        document.querySelectorAll('.view-controls .btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.getElementById(`filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`);
        if (activeBtn) activeBtn.classList.add('active');
    }

    displayBooks() {
        const booksGrid = document.getElementById('booksGrid');
        const contentTitle = document.getElementById('contentTitle');
        
        let booksToDisplay = this.isSearchMode ? this.searchResults : this.books;
        
        // Apply current filter
        if (!this.isSearchMode && this.currentFilter !== 'all') {
            booksToDisplay = booksToDisplay.filter(book => book.status === this.currentFilter);
        }

        if (booksToDisplay.length === 0) {
            booksGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-books"></i>
                    <h3>${this.isSearchMode ? 'No search results found' : 'No books available'}</h3>
                    <p>${this.isSearchMode ? 'Try adjusting your search criteria' : 'Add some books to get started!'}</p>
                </div>
            `;
            contentTitle.textContent = this.isSearchMode ? 'Search Results' : 'No Books';
            return;
        }

        contentTitle.textContent = this.isSearchMode ? 'Search Results' : 'All Books';
        
        booksGrid.innerHTML = booksToDisplay.map(book => this.createBookCard(book)).join('');
    }

    createBookCard(book) {
        const statusClass = book.status === 'available' ? 'available' : 'borrowed';
        const statusText = book.status === 'available' ? 'Available' : 'Borrowed';
        const statusBadgeClass = book.status === 'available' ? 'status-available' : 'status-borrowed';
        
        return `
            <div class="book-card ${statusClass}" onclick="libraryManager.showBookDetails('${book.id}')">
                <div class="book-cover">
                    <i class="fas fa-book"></i>
                </div>
                <div class="book-info">
                    <div class="book-title">${this.truncateText(book.title, 40)}</div>
                    <div class="book-author">by ${book.author}</div>
                    <div class="book-meta">
                        <span>${book.genre}</span>
                        <span class="book-status ${statusBadgeClass}">${statusText}</span>
                    </div>
                </div>
            </div>
        `;
    }

    showBookDetails(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        const modal = document.getElementById('bookDetailsModal');
        const title = document.getElementById('bookDetailsTitle');
        const content = document.getElementById('bookDetailsContent');
        const borrowBtn = document.getElementById('borrowReturnBtn');

        title.textContent = book.title;
        
        content.innerHTML = `
            <div class="book-details">
                <div class="book-detail-item">
                    <span class="book-detail-label">Author:</span>
                    <span class="book-detail-value">${book.author}</span>
                </div>
                <div class="book-detail-item">
                    <span class="book-detail-label">ISBN:</span>
                    <span class="book-detail-value">${book.isbn}</span>
                </div>
                <div class="book-detail-item">
                    <span class="book-detail-label">Genre:</span>
                    <span class="book-detail-value">${book.genre}</span>
                </div>
                <div class="book-detail-item">
                    <span class="book-detail-label">Publication Year:</span>
                    <span class="book-detail-value">${book.year || 'N/A'}</span>
                </div>
                <div class="book-detail-item">
                    <span class="book-detail-label">Pages:</span>
                    <span class="book-detail-value">${book.pages || 'N/A'}</span>
                </div>
                <div class="book-detail-item">
                    <span class="book-detail-label">Status:</span>
                    <span class="book-detail-value">
                        <span class="book-status ${book.status === 'available' ? 'status-available' : 'status-borrowed'}">
                            ${book.status === 'available' ? 'Available' : 'Borrowed'}
                        </span>
                    </span>
                </div>
                ${book.status === 'borrowed' ? `
                    <div class="book-detail-item">
                        <span class="book-detail-label">Borrowed by:</span>
                        <span class="book-detail-value">${book.borrower}</span>
                    </div>
                    <div class="book-detail-item">
                        <span class="book-detail-label">Borrowed on:</span>
                        <span class="book-detail-value">${new Date(book.borrowedDate).toLocaleDateString()}</span>
                    </div>
                ` : ''}
                <div class="book-detail-item">
                    <span class="book-detail-label">Added on:</span>
                    <span class="book-detail-value">${new Date(book.addedDate).toLocaleDateString()}</span>
                </div>
            </div>
        `;

        // Update borrow/return button
        if (book.status === 'available') {
            borrowBtn.textContent = 'Borrow Book';
            borrowBtn.onclick = () => this.borrowBook(bookId);
        } else {
            borrowBtn.textContent = 'Return Book';
            borrowBtn.onclick = () => this.returnBook(bookId);
        }

        modal.style.display = 'block';
    }

    borrowBook(bookId) {
        const borrower = prompt('Enter borrower name:');
        if (!borrower) return;

        const book = this.books.find(b => b.id === bookId);
        if (book) {
            book.status = 'borrowed';
            book.borrowedDate = new Date().toISOString();
            book.borrower = borrower;
            
            this.saveToLocalStorage();
            this.updateStats();
            this.displayBooks();
            closeModal('bookDetailsModal');
            this.showMessage(`Book borrowed by ${borrower}`, 'success');
        }
    }

    returnBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (book) {
            book.status = 'available';
            book.borrowedDate = null;
            book.borrower = null;
            
            this.saveToLocalStorage();
            this.updateStats();
            this.displayBooks();
            closeModal('bookDetailsModal');
            this.showMessage('Book returned successfully!', 'success');
        }
    }

    updateStats() {
        const totalBooks = this.books.length;
        const availableBooks = this.books.filter(book => book.status === 'available').length;
        const borrowedBooks = this.books.filter(book => book.status === 'borrowed').length;

        document.getElementById('totalBooks').textContent = totalBooks;
        document.getElementById('availableBooks').textContent = availableBooks;
        document.getElementById('borrowedBooks').textContent = borrowedBooks;
    }

    saveToLocalStorage() {
        localStorage.setItem('libraryBooks', JSON.stringify(this.books));
    }

    exportLibrary() {
        const dataStr = JSON.stringify(this.books, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'library_export.json';
        link.click();
        
        URL.revokeObjectURL(url);
        this.showMessage('Library data exported successfully!', 'success');
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        // Insert at the top of content area
        const contentArea = document.querySelector('.content-area');
        contentArea.insertBefore(messageDiv, contentArea.firstChild);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    }

    closeAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.style.display = 'none';
        });
    }
}

// Global functions for HTML onclick events
function showAddBookForm() {
    document.getElementById('addBookModal').style.display = 'block';
}

function showSearchForm() {
    document.getElementById('searchModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function filterBooks(filter) {
    libraryManager.filterBooks(filter);
}

function exportLibrary() {
    libraryManager.exportLibrary();
}

// Initialize the library manager when the page loads
let libraryManager;
document.addEventListener('DOMContentLoaded', () => {
    libraryManager = new LibraryManager();
});

// Add some CSS for active filter buttons
const style = document.createElement('style');
style.textContent = `
    .btn.active {
        background: #007bff !important;
        color: white !important;
    }
`;
document.head.appendChild(style);

