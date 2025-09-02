const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req,res) => {
  let username = req.body.username;
  let password = req.body.password;

  if(username && password){
    if(!isValid(username)){
        users.push({"username" : username, "password" : password});
        return res.status(200).json({"message" : "User registered successfully!"});
    }else{
        return res.status(409).json({"message" : "Username already present!"});
    }
  }
  else{
    return res.status(400).json({ "message": "Username and password are required" });
  }
  
});

function getBooks(){
    return new Promise((resolve) => {
        resolve(books);
    })
}

// Get the book list available in the shop
public_users.get('/',async (req, res) => {
    try{
        let books = await getBooks();
        console.log(books);
        let bookTitles = [];
        for (let key in books) {
            bookTitles.push(books[key].title);
        }

        return res.status(200).json({title: bookTitles});
    }catch(error){
        return res.status(500).json({ error: error.message });
    }
});

async function getBooksByISBN(isbn){
  let books = await getBooks();
  let book = books[isbn];
  return book;
}

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async (req, res) => {
    try{
        let isbn = req.params.isbn;
        let book = await getBooksByISBN(isbn);
        
        if(book) {
            return res.status(200).json(book);
        }
        return res.status(404).json({message: "Book not Found"});
    }catch(error){
        return res.status(500).json({error : error.message});
    }
 });

async function getBooksByAuthor(author){
  let books = await getBooks();
  let bookList = [];
  for (let key in books){
    if(books[key].author == author){
        bookList.push(books[key])
    }
  }
  return bookList;
}
  
// Get book details based on author
public_users.get('/author/:author', async (req, res) => {
  let author = req.params.author;
  let bookList = await getBooksByAuthor(author);
  if(bookList) {
    return res.status(200).json({bookList : bookList});
  }
  return res.status(404).json({message: "Author not Found"});
 });

 async function getBooksByTitle(title){
  let books = await getBooks();
  let bookList = [];
  for (let key in books){
    if(books[key].title == title){
        bookList.push(books[key])
    }
  }
  return bookList;
 }

// Get all books based on title
public_users.get('/title/:title', async (req, res) => {
  let title = req.params.title;
  let bookList = await getBooksByTitle(title);
  if(bookList) {
    return res.status(200).json({bookList : bookList});
  }
  return res.status(404).json({message: "Book not Found"});
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  let isbn = req.params.isbn;
  let bookObj = books[isbn];
  if(bookObj){
    return res.status(200).json(bookObj["reviews"]);
  }
  return res.status(404).json({"message" : "Book not found!"});
});

// Test route to list the users:
public_users.get("/users", (req, res) => {
    let userList = users.map((user) => {
        return user["username"];
       });
    res.send(JSON.stringify({userList : userList}));
})

module.exports.general = public_users;