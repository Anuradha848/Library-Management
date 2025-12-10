// Toggle form visibility
const addBookSection = document.querySelector(".add-book-section");
const toggleFormBtn = document.getElementById("toggle-form");
const booklist = document.getElementById("book-list");
let ArrayBook = [];

toggleFormBtn.addEventListener("click", () => {
    if (addBookSection.style.display === "none") {
        addBookSection.style.display = "block";
        toggleFormBtn.textContent = "Hide Form";
    } else {
        addBookSection.style.display = "none";
        toggleFormBtn.textContent = "Add New Book";
    }
});

// Show/hide ebook details
const selectType = document.getElementById("type");
const ebookDetails = document.getElementById("ebook-details");
selectType.addEventListener("change", () => {
    if (selectType.value === "E-Book") {
        ebookDetails.style.display = "block";
    } else {
        ebookDetails.style.display = "none";
    }
    displayBooks();
    //saveBookmarks();
});

// Book & Ebook classes
class Book {
    constructor(title, author) {
        this.title = title;
        this.author = author;
        this.id = Date.now().toString(36)+Math.random().toString(36).slice(2,7);
        this.type = "physical";
        this.available = true;
        this.borrower = null;
    }
    borrow(borrower) {
        this.available = false;
        this.borrower = borrower;
    }
    markReturn() {
        this.available = true;
        this.borrower = null;
    }
    getHTML() {
        return `<div class="book-card" data-id="${this.id}">
            <h3 class="book-title">${this.title}</h3>
            <div class="book-meta">Author: ${this.author}</div>
            <div class="book-meta">Status: ${this.borrower ? `Borrowed by ${this.borrower}` : `Available`}</div>
            <div class="book-actions">
                ${this.available ? `<button class="btn btn-borrow">Borrow</button>` : `<button class="btn btn-return">Return</button>`}
                <button class="btn btn-remove">Remove</button>
            </div>
        </div>`;
    }
}

class Ebook extends Book {
    constructor(title, author, filesize) {
        super(title, author);
        this.filesize = filesize;
        this.type = "ebook"; // consistent lowercase
    }
    borrow(borrower) {
        this.borrower = borrower; // ebooks don't become unavailable
    }
    markReturn() {
        this.borrower = null;
    }
    getHTML() {
        return `<div class="book-card ebook" data-id="${this.id}">
            <h3 class="book-title">${this.title}</h3>
            <div class="book-meta">Author: ${this.author}</div>
            <div class="book-meta">File Size: ${this.filesize}</div>
            <div class="book-meta">Status: ${this.borrower ? `Downloaded by ${this.borrower}` : `Available`}</div>
            <div class="book-actions">
                ${this.borrower ? `<button class="btn btn-return">Return</button>` : `<button class="btn btn-borrow">Download</button>`}
                <button class="btn btn-remove">Remove</button>
            </div>
        </div>`;
    }
}

// Handle form submit
const bookform = document.getElementById("book-form");
bookform.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const author = document.getElementById("author").value;
    //const type = document.getElementById("type").value;

    let book;
    if (selectType.value === "E-Book") {
        const filesize = document.getElementById("filesize").value;
        book = new Ebook(title, author, filesize);
    } else {
        book = new Book(title, author);
    }

    ArrayBook.push(book);
    displayBooks();
    saveBookmarks();
    bookform.reset();
    //ebookDetails.style.display = "none";
});

// Display books
function displayBooks() {
    booklist.innerHTML = "";
    if (ArrayBook.length === 0) {
        booklist.innerHTML = "<p>No Books Found</p>";
    }

    ArrayBook.forEach((book) => {
        booklist.innerHTML += book.getHTML();
    });

    // Borrow
    document.querySelectorAll(".btn-borrow").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const bookId = e.target.closest('.book-card').dataset.id;
            const borrower = prompt("Enter your name");
            if (borrower) borrowBooks(bookId, borrower);
        });
    });

    // Return
    document.querySelectorAll(".btn-return").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const bookId = e.target.closest('.book-card').dataset.id;
            returnBooks(bookId);
        });
    });

    // Remove
    document.querySelectorAll(".btn-remove").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const confirmRemove = confirm("Are you sure you want to remove this?");
            if (confirmRemove) {
                const bookId = e.target.closest('.book-card').dataset.id;
                removeBooks(bookId);
            }
        });
    });
}

// Borrow/Return/Remove
function borrowBooks(bookId, borrower) {
    ArrayBook.forEach(b => {
        if (b.id == bookId) {
            b.borrow(borrower);
        }
    });
    saveBookmarks();
    displayBooks();
}

function returnBooks(bookId) {
    ArrayBook.forEach(b => {
        if (b.id == bookId) {
            b.markReturn();
        }
    });
    saveBookmarks();
    displayBooks();
}

function removeBooks(bookId) {
    ArrayBook = ArrayBook.filter(book => book.id != bookId);
    saveBookmarks();
    displayBooks();
}

// LocalStorage save/load
function saveBookmarks() {
    localStorage.setItem("bookmarks", JSON.stringify(ArrayBook));
}

function loadBookmarks() {
    const stored = localStorage.getItem("bookmarks");
    const bookObjects = stored ? JSON.parse(stored) : [];

    ArrayBook = bookObjects.map(obj => {
        let book;
        if (obj.type === "ebook") {
            book = new Ebook(obj.title, obj.author, obj.filesize);
        } else {
            book = new Book(obj.title, obj.author);
        }
        book.id = obj.id;
        book.borrower = obj.borrower;
        book.available = obj.available;
        return book;
    });
}

// Init
document.addEventListener("DOMContentLoaded", () => {
    loadBookmarks();
    if(ArrayBook.length===0){
    addDefaultBooks();
    }
    displayBooks();
});

//defaultbooks
function addDefaultBooks(){
     const defaultBooks = [
      new Book("To Kill a Mockingbird", "Harper Lee"),
      new Book("1984", "George Orwell"),
      new Book("The Great Gatsby", "F. Scott Fitzgerald"),
      new Book("Pride and Prejudice", "Jane Austen")
    ];

  const defaultEbooks = [
      new E-Book("The Digital Age", "Mark Stevenson", 3.5),
      new E-Book("Programming Basics", "John Smith", 8.2),
      new E-Book("Artificial Intelligence", "Alan Turing", 5.7)
    ];
    [...defaultBooks,...defaultEbooks].forEach(book=>{
        ArrayBook.push(book);
    })
    saveBookmarks();
}
